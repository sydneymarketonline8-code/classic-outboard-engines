/**
 * Create or reset an owner account.
 * Usage: npm run admin:create -- owner@example.com "Owner Name" "a-strong-password"
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const [email, name, password] = process.argv.slice(2);
  if (!email || !name || !password || password.length < 10) {
    console.error('Usage: npm run admin:create -- <email> "<name>" "<password (10+ chars)>"');
    process.exit(1);
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.adminUser.upsert({
    where: { email: email.toLowerCase() },
    update: { name, passwordHash },
    create: { email: email.toLowerCase(), name, passwordHash },
  });
  console.log(`Owner account ready: ${user.email}`);
}

main().finally(() => prisma.$disconnect());
