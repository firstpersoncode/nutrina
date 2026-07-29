CREATE TABLE "admin_config" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"google_sheets_client_email" text,
	"google_sheets_private_key" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
