CREATE TYPE "public"."feature_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TABLE "features" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text,
	"status" "feature_status" DEFAULT 'draft' NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"template" text NOT NULL,
	"content" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"description" text,
	"meta_description" text,
	"meta_title" text,
	"meta_tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_private" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"published_at" timestamp with time zone,
	"published_by" uuid
);
--> statement-breakpoint
ALTER TABLE "features" ADD CONSTRAINT "features_created_by_admins_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admins"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "features" ADD CONSTRAINT "features_published_by_admins_id_fk" FOREIGN KEY ("published_by") REFERENCES "public"."admins"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "features_status_idx" ON "features" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "features_code_uq" ON "features" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "features_slug_uq" ON "features" USING btree ("slug");