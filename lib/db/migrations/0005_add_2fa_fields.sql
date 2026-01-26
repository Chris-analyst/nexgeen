-- Migration: Add 2FA support fields to users table
-- Date: 2026-01-26
-- Feature: #279 - Two-factor authentication ready (optional)

-- Add TOTP secret column for storing authenticator app secret keys
ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_secret VARCHAR(255);

-- Add backup codes column for storing encrypted backup recovery codes
ALTER TABLE users ADD COLUMN IF NOT EXISTS backup_codes JSONB;

-- Add 2FA enabled flag to track whether user has activated two-factor authentication
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN NOT NULL DEFAULT FALSE;

-- Add comment for documentation
COMMENT ON COLUMN users.totp_secret IS 'TOTP secret key for authenticator apps (e.g., Google Authenticator, Authy)';
COMMENT ON COLUMN users.backup_codes IS 'Encrypted backup recovery codes for account recovery when TOTP device unavailable';
COMMENT ON COLUMN users.two_factor_enabled IS 'Flag indicating whether user has activated two-factor authentication';
