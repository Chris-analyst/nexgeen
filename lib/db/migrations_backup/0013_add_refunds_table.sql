-- Feature #95: Add refunds table
-- Create refund_status enum
CREATE TYPE refund_status AS ENUM ('pending', 'approved', 'rejected', 'processed');

-- Create refunds table
CREATE TABLE IF NOT EXISTS refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  reason TEXT NOT NULL,
  status refund_status NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  stripe_refund_id VARCHAR(255) UNIQUE,
  processed_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS refunds_order_id_idx ON refunds(order_id);
CREATE INDEX IF NOT EXISTS refunds_user_id_idx ON refunds(user_id);
CREATE INDEX IF NOT EXISTS refunds_status_idx ON refunds(status);
CREATE UNIQUE INDEX IF NOT EXISTS refunds_stripe_refund_idx ON refunds(stripe_refund_id);

-- Add refunds relation to orders (for Drizzle relations)
COMMENT ON TABLE refunds IS 'Stores refund requests and their status';
