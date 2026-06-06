/**
 * Promote a user to platform admin by email.
 * Usage: node scripts/promote-admin.mjs you@example.com
 */
import { PrismaClient } from "@prisma/client";

const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/promote-admin.mjs <email>");
  process.exit(1);
}

const db = new PrismaClient();

try {
  const user = await db.user.update({
    where: { email },
    data: { platformRole: "ADMIN", status: "ACTIVE" },
    select: { id: true, email: true, platformRole: true },
  });
  console.log(`Promoted ${user.email} to ADMIN (${user.id})`);
} catch (e) {
  if (e.code === "P2025") {
    console.error(`No user found with email: ${email}`);
  } else {
    console.error(e);
  }
  process.exit(1);
} finally {
  await db.$disconnect();
}
