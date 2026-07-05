import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index";
import { admins } from "./schema";

/**
 * Seed baseline data: the super-admin account only.
 * Run with: yarn db:seed
 */
async function main() {
  console.log("Seeding…");

  const passwordHash = await bcrypt.hash("admin123", 10);
  const [admin] = await db
    .insert(admins)
    .values({
      name: "Super Admin",
      username: "admin",
      password: passwordHash,
      accessLevel: 9,
    })
    .onConflictDoNothing({ target: admins.username })
    .returning();

  console.log("admin:", admin?.username ?? "(already exists)");
  console.log("Done.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
