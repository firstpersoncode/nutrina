ALTER TABLE "admin_config" ADD COLUMN "contact_whatsapp" text;--> statement-breakpoint
INSERT INTO "admin_config" (id, contact_whatsapp)
SELECT 1, contact_whatsapp FROM "site_config" WHERE id = 1
ON CONFLICT (id) DO UPDATE SET contact_whatsapp = EXCLUDED.contact_whatsapp;--> statement-breakpoint
ALTER TABLE "site_config" DROP COLUMN "contact_whatsapp";