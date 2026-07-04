ALTER TABLE "customer_refund_requests" ADD COLUMN "bank_account" text;--> statement-breakpoint
ALTER TABLE "refunds" ADD COLUMN "bank_account" text;