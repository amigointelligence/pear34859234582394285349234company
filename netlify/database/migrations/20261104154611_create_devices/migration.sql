CREATE TABLE "devices" (
	"serial" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"order_id" text NOT NULL,
	"nickname" text,
	"os_version" text NOT NULL,
	"os_updated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "devices_user_id_idx" ON "devices" ("user_id");