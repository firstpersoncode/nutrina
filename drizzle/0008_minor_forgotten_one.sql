ALTER TABLE "deliveries" ADD COLUMN "code" text;--> statement-breakpoint
ALTER TABLE "fulfillments" ADD COLUMN "code" text;--> statement-breakpoint
CREATE UNIQUE INDEX "deliveries_code_uq" ON "deliveries" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "fulfillments_code_uq" ON "fulfillments" USING btree ("code");