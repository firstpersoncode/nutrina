ALTER TABLE "products" ADD COLUMN "promo_id" uuid;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_promo_id_promos_id_fk" FOREIGN KEY ("promo_id") REFERENCES "public"."promos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "products_promo_idx" ON "products" USING btree ("promo_id");--> statement-breakpoint
ALTER TABLE "promos" DROP COLUMN "applicable_products";--> statement-breakpoint
ALTER TABLE "promos" DROP COLUMN "applicable_order_min_days";--> statement-breakpoint
ALTER TABLE "promos" DROP COLUMN "applicable_order_max_days";--> statement-breakpoint
ALTER TABLE "promos" DROP COLUMN "quantity";