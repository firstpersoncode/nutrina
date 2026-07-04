CREATE TABLE "courier_signin_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone" text NOT NULL,
	"courier_id" uuid,
	"label" text,
	"status" "otp_request_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"approved_at" timestamp with time zone,
	"approved_by" uuid
);
--> statement-breakpoint
CREATE TABLE "customer_refund_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone" text NOT NULL,
	"order_id" uuid NOT NULL,
	"customer_id" uuid,
	"label" text,
	"status" "otp_request_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"approved_at" timestamp with time zone,
	"approved_by" uuid
);
--> statement-breakpoint
DROP TABLE "otp_requests" CASCADE;--> statement-breakpoint
ALTER TABLE "courier_signin_requests" ADD CONSTRAINT "courier_signin_requests_courier_id_couriers_id_fk" FOREIGN KEY ("courier_id") REFERENCES "public"."couriers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courier_signin_requests" ADD CONSTRAINT "courier_signin_requests_approved_by_admins_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."admins"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_refund_requests" ADD CONSTRAINT "customer_refund_requests_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_refund_requests" ADD CONSTRAINT "customer_refund_requests_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_refund_requests" ADD CONSTRAINT "customer_refund_requests_approved_by_admins_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."admins"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "courier_signin_requests_status_idx" ON "courier_signin_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "courier_signin_requests_created_idx" ON "courier_signin_requests" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "customer_refund_requests_status_idx" ON "customer_refund_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "customer_refund_requests_created_idx" ON "customer_refund_requests" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "customer_refund_requests_order_idx" ON "customer_refund_requests" USING btree ("order_id");