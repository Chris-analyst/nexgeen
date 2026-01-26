/**
 * Delete test program for Feature #146 regression test
 */

import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { eq } from 'drizzle-orm';

config();

const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;

async function main() {
  const programId = process.argv[2];
  if (!programId) {
    console.error('Please provide program ID as argument');
    process.exit(1);
  }

  console.log(`🗑️  Deleting test program: ${programId}`);

  const sql = postgres(connectionString);
  const db = drizzle(sql, { schema });

  try {
    await db.delete(schema.programs).where(eq(schema.programs.id, programId));
    console.log('✅ Program deleted successfully');
  } catch (error) {
    console.error('❌ Error deleting program:', error);
  } finally {
    await sql.end();
  }
}

main();
