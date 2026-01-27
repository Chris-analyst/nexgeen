import { db } from '../lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function runMigration() {
  console.log('Running refund table migration...');

  try {
    // Create refund_status enum
    await sql`CREATE TYPE IF NOT EXISTS refund_status AS ENUM ('pending', 'approved', 'rejected', 'processed');`;
    console.log('✓ Created refund_status enum');

    // Create refunds table
    await sql`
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
    `;
    console.log('✓ Created refunds table');

    // Create indexes
    await sql`CREATE INDEX IF NOT EXISTS refunds_order_id_idx ON refunds(order_id);`;
    await sql`CREATE INDEX IF NOT EXISTS refunds_user_id_idx ON refunds(user_id);`;
    await sql`CREATE INDEX IF NOT EXISTS refunds_status_idx ON refunds(status);`;
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS refunds_stripe_refund_idx ON refunds(stripe_refund_id);`;
    console.log('✓ Created indexes');

    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration().then(() => process.exit(0));
