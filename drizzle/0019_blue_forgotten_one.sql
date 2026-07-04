CREATE TABLE "courier_coordinates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"courier_id" uuid NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"province" text,
	"city" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "courier_coordinates" ADD CONSTRAINT "courier_coordinates_courier_id_couriers_id_fk" FOREIGN KEY ("courier_id") REFERENCES "public"."couriers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "courier_coordinates_courier_idx" ON "courier_coordinates" USING btree ("courier_id");--> statement-breakpoint
CREATE INDEX "courier_coordinates_created_idx" ON "courier_coordinates" USING btree ("created_at");