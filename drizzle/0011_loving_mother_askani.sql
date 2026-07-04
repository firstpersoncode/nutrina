ALTER TABLE "blogs" ADD COLUMN "code" text;--> statement-breakpoint
CREATE UNIQUE INDEX "blogs_code_uq" ON "blogs" USING btree ("code");