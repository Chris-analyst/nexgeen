import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../schema';
import 'dotenv/config';

async function runMigration() {
  console.log('🔄 Running migration: Add course price field...');

  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('POSTGRES_URL environment variable is not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  try {
    // Add price column to courses table
    await client`
      ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "price" DECIMAL(10, 2) NOT NULL DEFAULT 0;
    `;
    console.log('✅ Added price column to courses table');

    // Add comment
    await client`
      COMMENT ON COLUMN "courses"."price" IS 'Individual course price in USD (default 0 means course not sold separately)';
    `;
    console.log('✅ Added comment to price column');

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

runMigration().catch(console.error);
