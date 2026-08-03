CREATE TABLE "configs" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
INSERT INTO "configs" ("key", "value", "updated_at")
SELECT
	'site_config',
	jsonb_build_object(
		'companyName', company_name,
		'logo', logo,
		'navigations', navigations,
		'footerLinks', footer_links,
		'footerText', footer_text,
		'languages', languages,
		'defaultLanguage', default_language,
		'translations', translations
	),
	updated_at
FROM "site_config"
WHERE id = 1;
--> statement-breakpoint
INSERT INTO "configs" ("key", "value", "updated_at")
SELECT
	'admin_config',
	jsonb_build_object(
		'googleSheetsClientEmail', google_sheets_client_email,
		'googleSheetsPrivateKey', google_sheets_private_key,
		'contactWhatsapp', contact_whatsapp
	),
	updated_at
FROM "admin_config"
WHERE id = 1;
--> statement-breakpoint
INSERT INTO "configs" ("key", "value", "updated_at")
SELECT
	'payment_methods',
	COALESCE(
		jsonb_agg(
			jsonb_build_object(
				'id', id,
				'bankName', bank_name,
				'accountName', account_name,
				'accountNumber', account_number,
				'note', note,
				'isActive', is_active,
				'sortOrder', sort_order,
				'createdAt', created_at
			) ORDER BY sort_order, created_at
		),
		'[]'::jsonb
	),
	now()
FROM "payment_methods";
--> statement-breakpoint
DROP TABLE "admin_config" CASCADE;
--> statement-breakpoint
DROP TABLE "payment_methods" CASCADE;
--> statement-breakpoint
DROP TABLE "site_config" CASCADE;
