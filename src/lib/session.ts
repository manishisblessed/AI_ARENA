import { headers } from "next/headers";
import type { PlatformRole, UserStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { extractBearerToken, verifyMobileToken } from "@/lib/mobile-token";
import { ForbiddenError, UnauthorizedError } from "@/lib/rbac";

export interface AuthSession {
  user: {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
    platformRole: PlatformRole;
    status: UserStatus;
  };
  via: "cookie" | "bearer";
}

async function authFromBearer(): Promise<AuthSession | null> {
  // Mobile clients send `Authorization: Bearer <jwt>`. Web clients use
  // NextAuth cookies and never hit this branch.
  const headerStore = await headers();
  const token = extractBearerToken(headerStore.get("authorization"));
  if (!token) return null;

  const payload = verifyMobileToken(token);
  if (!payload) return null;

  const dbUser = await db.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      platformRole: true,
      status: true,
    },
  });
  if (!dbUser) return null;

  return {
    user: {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      image: dbUser.image,
      platformRole: dbUser.platformRole,
      status: dbUser.status,
    },
    via: "bearer",
  };
}

export async function requireAuth(): Promise<AuthSession> {
  const bearer = await authFromBearer();
  if (bearer) {
    if (bearer.user.status === "SUSPENDED") {
      throw new ForbiddenError("Account suspended");
    }
    return bearer;
  }

  const session = await auth();
  if (!session?.user?.id) {
    throw new UnauthorizedError();
  }

  const dbUser = await db.user.findUnique({
    where: { id: session.user.id },
    select: { status: true, platformRole: true },
  });

  if (!dbUser) {
    throw new UnauthorizedError("Account no longer exists");
  }
  if (dbUser.status === "SUSPENDED") {
    throw new ForbiddenError("Account suspended");
  }

  session.user.platformRole = dbUser.platformRole;
  return {
    user: {
      id: session.user.id,
      email: session.user.email ?? null,
      name: session.user.name ?? null,
      image: session.user.image ?? null,
      platformRole: dbUser.platformRole,
      status: dbUser.status,
    },
    via: "cookie",
  };
}

export async function requireAdmin(): Promise<AuthSession> {
  const session = await requireAuth();
  if (session.user.platformRole !== "ADMIN") {
    throw new ForbiddenError("Admin access required");
  }
  return session;
}

export function isPlatformAdmin(platformRole: string | undefined): boolean {
  return platformRole === "ADMIN";
}
