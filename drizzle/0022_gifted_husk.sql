ALTER TABLE "customer_refund_requests" ADD COLUMN "bank_name" text;--> statement-breakpoint
ALTER TABLE "customer_refund_requests" ADD COLUMN "bank_account_name" text;--> statement-breakpoint
ALTER TABLE "refunds" ADD COLUMN "bank_name" text;--> statement-breakpoint
ALTER TABLE "refunds" ADD COLUMN "bank_account_name" text;