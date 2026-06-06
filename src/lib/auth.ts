import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import type { PlatformRole, UserStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/validations/auth";

const googleEnabled =
  Boolean(process.env.GOOGLE_CLIENT_ID) &&
  Boolean(process.env.GOOGLE_CLIENT_SECRET);

async function loadUserClaims(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { platformRole: true, status: true },
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: "/login",
  },
  providers: [
    ...(googleEnabled
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await db.user.findUnique({
          where: { email: parsed.data.email },
        });

        if (!user?.passwordHash) return null;

        const valid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash
        );
        if (!valid) return null;

        if (user.status === "SUSPENDED") return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          platformRole: user.platformRole,
          status: user.status,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.id) return true;
      const dbUser = await loadUserClaims(user.id);
      if (dbUser?.status === "SUSPENDED") return false;
      return true;
    },
    async jwt({ token, user }) {
      // Only load from DB on sign-in (Node.js). Middleware runs on Edge and
      // cannot use Prisma — role/status must live in the JWT after login.
      if (user?.id) {
        token.sub = user.id;
        const dbUser = await loadUserClaims(user.id);
        const u = user as {
          platformRole?: PlatformRole;
          status?: UserStatus;
        };
        token.platformRole =
          dbUser?.platformRole ?? u.platformRole ?? "USER";
        token.status = dbUser?.status ?? u.status ?? "ACTIVE";
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.platformRole =
          (token.platformRole as PlatformRole | undefined) ?? "USER";
        session.user.status =
          (token.status as UserStatus | undefined) ?? "ACTIVE";
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      const existing = await db.workspaceMember.findFirst({
        where: { userId: user.id },
      });
      if (!existing && user.id) {
        await db.workspace.create({
          data: {
            name: `${user.name ?? "My"}'s Workspace`,
            ownerId: user.id,
            members: {
              create: { userId: user.id, role: "OWNER" },
            },
          },
        });
        await db.subscription.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            plan: "FREE",
            status: "ACTIVE",
          },
          update: {},
        });
      }
    },
  },
});
