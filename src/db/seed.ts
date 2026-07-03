import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index";
import { admins, customers, products, siteConfig } from "./schema";
import { productCode } from "./codes";

/**
 * Seed baseline data. Run with: yarn db:seed
 * Requires DATABASE_URL pointing at a Neon (or Neon-proxy) Postgres.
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

  const adminId = admin?.id;
  console.log("admin:", admin?.username ?? "(already exists)");

  await db
    .insert(customers)
    .values([
      { name: "Andi Wijaya", email: "andi@example.com", phone: "+628111111111", createdBy: adminId },
      { name: "Budi Santoso", email: "budi@example.com", phone: "+628122222222", createdBy: adminId },
      { name: "Citra Lestari", email: "citra@example.com", phone: "+628133333333", createdBy: adminId },
    ])
    .onConflictDoNothing();

  await db
    .insert(products)
    .values([
      { code: productCode(), title: "Green Detox Bowl", status: "active", price: 55000, labels: ["vegan", "detox"], createdBy: adminId },
      { code: productCode(), title: "Protein Power Meal", status: "active", price: 75000, labels: ["high-protein"], createdBy: adminId },
    ])
    .onConflictDoNothing();

  await db
    .insert(siteConfig)
    .values({ id: 1 })
    .onConflictDoNothing({ target: siteConfig.id });

  console.log("Done.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
