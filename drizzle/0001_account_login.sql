CREATE UNIQUE INDEX "account_login_idx" ON "account" USING btree ("provider_id","account_id");--> statement-breakpoint
UPDATE "session" SET "ip_address" = NULL, "user_agent" = NULL;
