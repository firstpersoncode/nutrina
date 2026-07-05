ALTER TABLE "site_config" ADD COLUMN "company_name" text DEFAULT 'Nutrina' NOT NULL;--> statement-breakpoint
ALTER TABLE "site_config" ADD COLUMN "logo" text;--> statement-breakpoint
ALTER TABLE "site_config" ADD COLUMN "navigations" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "site_config" ADD COLUMN "footer_links" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "site_config" ADD COLUMN "footer_text" text;--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "featured_products";--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "featured_promos";--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "hero_banners";--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "section_products";--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "section_promos";--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "featured_blogs";--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "product_filters";