-- Create password_reset_tokens table
CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "token" varchar(255) NOT NULL UNIQUE,
    "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "expires_at" timestamp NOT NULL,
    "consumed" boolean NOT NULL DEFAULT false,
    "consumed_at" timestamp,
    "created_at" timestamp NOT NULL DEFAULT now()
);

-- Create indexes for password_reset_tokens
CREATE UNIQUE INDEX IF NOT EXISTS "password_reset_tokens_token_unique" ON "password_reset_tokens"("token");
CREATE INDEX IF NOT EXISTS "password_reset_tokens_user_id_idx" ON "password_reset_tokens"("user_id");
CREATE INDEX IF NOT EXISTS "password_reset_tokens_expires_at_idx" ON "password_reset_tokens"("expires_at");
CREATE INDEX IF NOT EXISTS "password_reset_tokens_consumed_idx" ON "password_reset_tokens"("consumed");
