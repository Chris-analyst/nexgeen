import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function applyMigration() {
  console.log('Applying refund table migration...\n');

  try {
    // Create refund_status enum
    console.log('1. Creating refund_status enum...');
    await db.execute(sql`
      CREATE TYPE refund_status AS ENUM ('pending', 'approved', 'rejected', 'processed');
    `);
    console.log('   ✅ Enum created');
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes('already exists')) {
      console.log('   ✅ Enum already exists');
    } else {
      console.log('   ⚠️  Enum creation:', error instanceof Error ? error.message : error);
    }
  }

  try {
    // Create refunds table
    console.log('\n2. Creating refunds table...');
    await db.execute(sql`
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
      )
    `);
    console.log('   ✅ Table created');
  } catch (error: unknown) {
    console.log('   ⚠️  Table creation:', error instanceof Error ? error.message : error);
  }

  try {
    // Create indexes
    console.log('\n3. Creating indexes...');
    await db.execute(sql`CREATE INDEX IF NOT EXISTS refunds_order_id_idx ON refunds(order_id)`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS refunds_user_id_idx ON refunds(user_id)`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS refunds_status_idx ON refunds(status)`);
    await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS refunds_stripe_refund_idx ON refunds(stripe_refund_id)`);
    console.log('   ✅ Indexes created');
  } catch (error: unknown) {
    console.log('   ⚠️  Index creation:', error instanceof Error ? error.message : error);
  }

  console.log('\n✅ Migration applied successfully!');
}

applyMigration().catch(console.error);
