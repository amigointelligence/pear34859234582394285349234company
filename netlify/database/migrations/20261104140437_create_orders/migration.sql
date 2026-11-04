CREATE TABLE "orders" (
	"id" text PRIMARY KEY,
	"email" text NOT NULL,
	"shipping" jsonb NOT NULL,
	"items" jsonb NOT NULL,
	"delivery_method" text NOT NULL,
	"payment_method" text NOT NULL,
	"subtotal" integer NOT NULL,
	"shipping_cost" integer NOT NULL,
	"total" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "orders_email_idx" ON "orders" ("email");