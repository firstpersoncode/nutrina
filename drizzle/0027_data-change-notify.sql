-- Add pg_notify to the data-version bump so cache consumers can react to
-- writes in real time (LISTEN data_change) instead of polling the DB.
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
		PERFORM pg_notify('data_change', d);
	END IF;
	RETURN NULL;
END;
$$ LANGUAGE plpgsql;
