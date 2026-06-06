/**
 * Reset a user's password (credentials login).
 * Usage: node scripts/reset-password.mjs manish@shahworks.com "YourNewPassword8"
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const email = process.argv[2]?.trim().toLowerCase();
const password = process.argv[3];

if (!email || !password) {
  console.error(
    'Usage: node scripts/reset-password.mjs <email> "<new-password>"'
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters");
  process.exit(1);
}

const db = new PrismaClient();

try {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db.user.update({
    where: { email },
    data: { passwordHash, status: "ACTIVE" },
    select: { id: true, email: true, platformRole: true },
  });
  console.log(`Password updated for ${user.email} (${user.platformRole})`);
  console.log("Sign in at /login — use this password with email/password.");
} catch (e) {
  if (e.code === "P2025") {
    console.error(`No user found: ${email}`);
  } else {
    console.error(e);
  }
  process.exit(1);
} finally {
  await db.$disconnect();
}
