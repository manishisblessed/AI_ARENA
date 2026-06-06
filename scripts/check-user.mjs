import { PrismaClient } from "@prisma/client";

const email = process.argv[2] ?? "manish@shahworks.com";
const db = new PrismaClient();

const user = await db.user.findUnique({
  where: { email },
  select: {
    id: true,
    email: true,
    platformRole: true,
    status: true,
    passwordHash: true,
    accounts: { select: { provider: true } },
  },
});

if (!user) {
  console.log("User not found:", email);
} else {
  console.log({
    id: user.id,
    email: user.email,
    platformRole: user.platformRole,
    status: user.status,
    hasPassword: Boolean(user.passwordHash),
    passwordHashLength: user.passwordHash?.length ?? 0,
    accounts: user.accounts.map((a) => a.provider),
  });
}

await db.$disconnect();
