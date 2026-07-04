ALTER TABLE "payment_proofs" ALTER COLUMN "url" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "payment_proofs" ADD COLUMN "object_key" text;