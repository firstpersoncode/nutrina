ALTER TABLE "blogs" ALTER COLUMN "content" SET DATA TYPE jsonb USING COALESCE(to_jsonb(content), '{}'::jsonb);--> statement-breakpoint
UPDATE "blogs" SET "content" = '{}'::jsonb WHERE "content" IS NULL;--> statement-breakpoint
ALTER TABLE "blogs" ALTER COLUMN "content" SET DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "blogs" ALTER COLUMN "content" SET NOT NULL;