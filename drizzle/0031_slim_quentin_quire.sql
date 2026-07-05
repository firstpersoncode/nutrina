-- Template-driven product/promo detail content: content becomes the filled
-- template structure (jsonb). Legacy free-form HTML is discarded ('{}').
ALTER TABLE "products" ALTER COLUMN "content" SET DATA TYPE jsonb USING '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "content" SET DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "content" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "promos" ALTER COLUMN "content" SET DATA TYPE jsonb USING '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "promos" ALTER COLUMN "content" SET DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "promos" ALTER COLUMN "content" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "template" text DEFAULT 'product-detail' NOT NULL;--> statement-breakpoint
ALTER TABLE "promos" ADD COLUMN "template" text DEFAULT 'promo-detail' NOT NULL;
