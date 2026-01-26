/**
 * Delete test candidate for Feature #146 regression test
 */

import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { eq } from 'drizzle-orm';

config();

const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;

async function main() {
  const userId = process.argv[2];
  if (!userId) {
    console.error('Please provide user ID as argument');
    process.exit(1);
  }

  console.log(`🗑️  Deleting test user (cascade deletes candidate): ${userId}`);

  const sql = postgres(connectionString);
  const db = drizzle(sql, { schema });

  try {
    await db.delete(schema.users).where(eq(schema.users.id, userId));
    console.log('✅ User deleted successfully (candidate profile cascade deleted)');
  } catch (error) {
    console.error('❌ Error deleting user:', error);
  } finally {
    await sql.end();
  }
}

main();
