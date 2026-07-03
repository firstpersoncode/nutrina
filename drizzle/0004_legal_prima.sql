ALTER TABLE "customers" ADD COLUMN "lead_token" uuid DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "sku" text;--> statement-breakpoint
CREATE UNIQUE INDEX "customers_lead_token_uq" ON "customers" USING btree ("lead_token");