ALTER TABLE "fulfillments" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "receipts" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "fulfillments" CASCADE;--> statement-breakpoint
DROP TABLE "receipts" CASCADE;--> statement-breakpoint
ALTER TABLE "payment_proofs" DROP CONSTRAINT "payment_proofs_payment_id_payments_id_fk";
--> statement-breakpoint
ALTER TABLE "refund_proofs" DROP CONSTRAINT "refund_proofs_refund_id_refunds_id_fk";
--> statement-breakpoint
DROP INDEX "payment_proofs_fulfillment_idx";--> statement-breakpoint
DROP INDEX "refund_proofs_receipt_idx";--> statement-breakpoint
ALTER TABLE "payment_proofs" ALTER COLUMN "payment_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "refund_proofs" ALTER COLUMN "refund_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "payment_proofs" ADD CONSTRAINT "payment_proofs_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refund_proofs" ADD CONSTRAINT "refund_proofs_refund_id_refunds_id_fk" FOREIGN KEY ("refund_id") REFERENCES "public"."refunds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_proofs_payment_idx" ON "payment_proofs" USING btree ("payment_id");--> statement-breakpoint
CREATE INDEX "refund_proofs_refund_idx" ON "refund_proofs" USING btree ("refund_id");--> statement-breakpoint
ALTER TABLE "payment_proofs" DROP COLUMN "fulfillment_id";--> statement-breakpoint
ALTER TABLE "refund_proofs" DROP COLUMN "receipt_id";--> statement-breakpoint
DROP TYPE "public"."fulfillment_status";--> statement-breakpoint
DROP TYPE "public"."receipt_status";