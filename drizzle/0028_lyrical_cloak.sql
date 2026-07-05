-- Remove all cache awareness from the database: drop the version-bump
-- triggers, the trigger function, and the data_versions table. Cache
-- invalidation now watches Postgres's built-in write statistics instead.
DROP TRIGGER IF EXISTS products_bump_data_version ON "products";--> statement-breakpoint
DROP TRIGGER IF EXISTS promos_bump_data_version ON "promos";--> statement-breakpoint
DROP TRIGGER IF EXISTS blogs_bump_data_version ON "blogs";--> statement-breakpoint
DROP TRIGGER IF EXISTS pages_bump_data_version ON "pages";--> statement-breakpoint
DROP TRIGGER IF EXISTS site_config_bump_data_version ON "site_config";--> statement-breakpoint
DROP TRIGGER IF EXISTS payment_methods_bump_data_version ON "payment_methods";--> statement-breakpoint
DROP FUNCTION IF EXISTS bump_data_version();--> statement-breakpoint
DROP TABLE "data_versions" CASCADE;
