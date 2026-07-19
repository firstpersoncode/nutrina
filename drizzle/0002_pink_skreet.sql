ALTER TABLE "deliveries" ADD COLUMN "delivery_address" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "delivery_city" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "delivery_province" text;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "delivery_lat" double precision;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "delivery_lng" double precision;--> statement-breakpoint
ALTER TABLE "deliveries" ADD COLUMN "delivery_contact" text;--> statement-breakpoint

-- Backfill existing deliveries from the order customer's current primary
-- address. Historical rows reflect "address as of migration", not "as of
-- delivery creation" — the best available snapshot for pre-existing data.
UPDATE "deliveries" AS d
SET
  "delivery_address" = a."address",
  "delivery_city" = a."city",
  "delivery_province" = a."province",
  "delivery_lat" = a."lat",
  "delivery_lng" = a."lng",
  "delivery_contact" = a."contact"
FROM "orders" AS o
JOIN "addresses" AS a
  ON a."owner_id" = o."customer_id"
 AND a."is_primary" = true
WHERE d."order_id" = o."id"
  AND d."delivery_address" IS NULL;
