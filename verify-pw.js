// Verify the password hash in the DB is correct
const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");
const prisma = new PrismaClient();

function verifyPassword(password, stored) {
  try {
    const [scheme, salt, hash] = stored.split("$");
    if (scheme !== "scrypt" || !salt || !hash) return false;
    const computed = crypto.scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 }).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(computed, "hex"));
  } catch (e) {
    return false;
  }
}

async function main() {
  const user = await prisma.user.findUnique({ where: { email: "sneha@campusos.edu" } });
  if (!user) { console.log("User not found!"); return; }
  console.log("User found:", user.name);
  console.log("Hash prefix:", user.passwordHash.slice(0, 20) + "...");
  const ok = verifyPassword("password123", user.passwordHash);
  console.log("Password 'password123' valid:", ok);
}

main().finally(() => prisma.$disconnect());
