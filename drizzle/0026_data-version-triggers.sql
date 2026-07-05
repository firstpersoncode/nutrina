-- Data-version bump triggers: any write to a content table bumps its domain's
-- version in data_versions. The customer-facing cache keys off these versions,
-- so writer modules never touch cache code.
INSERT INTO "data_versions" ("domain") VALUES
	('products'), ('promos'), ('blogs'), ('pages'), ('site-config'), ('payment-methods')
ON CONFLICT ("domain") DO NOTHING;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION bump_data_version() RETURNS trigger AS $$
DECLARE d text;
BEGIN
	d := CASE TG_TABLE_NAME
		WHEN 'products' THEN 'products'
		WHEN 'promos' THEN 'promos'
		WHEN 'blogs' THEN 'blogs'
		WHEN 'pages' THEN 'pages'
		WHEN 'site_config' THEN 'site-config'
		WHEN 'payment_methods' THEN 'payment-methods'
	END;
	IF d IS NOT NULL THEN
		INSERT INTO data_versions (domain, version, updated_at) VALUES (d, 2, now())
		ON CONFLICT (domain) DO UPDATE SET version = data_versions.version + 1, updated_at = now();
	END IF;
	RETURN NULL;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER products_bump_data_version AFTER INSERT OR UPDATE OR DELETE ON "products" FOR EACH STATEMENT EXECUTE FUNCTION bump_data_version();
--> statement-breakpoint
CREATE TRIGGER promos_bump_data_version AFTER INSERT OR UPDATE OR DELETE ON "promos" FOR EACH STATEMENT EXECUTE FUNCTION bump_data_version();
--> statement-breakpoint
CREATE TRIGGER blogs_bump_data_version AFTER INSERT OR UPDATE OR DELETE ON "blogs" FOR EACH STATEMENT EXECUTE FUNCTION bump_data_version();
--> statement-breakpoint
CREATE TRIGGER pages_bump_data_version AFTER INSERT OR UPDATE OR DELETE ON "pages" FOR EACH STATEMENT EXECUTE FUNCTION bump_data_version();
--> statement-breakpoint
CREATE TRIGGER site_config_bump_data_version AFTER INSERT OR UPDATE OR DELETE ON "site_config" FOR EACH STATEMENT EXECUTE FUNCTION bump_data_version();
--> statement-breakpoint
CREATE TRIGGER payment_methods_bump_data_version AFTER INSERT OR UPDATE OR DELETE ON "payment_methods" FOR EACH STATEMENT EXECUTE FUNCTION bump_data_version();
