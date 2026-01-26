import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { eq } from 'drizzle-orm';

// Load environment variables
config();

const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;
const programId = 'ee408a97-8617-4366-97a4-855bcae67b3c';
const userId = 'ff552118-5600-480a-995c-42aae3913db1';

async function main() {
  console.log('🗑️  Deleting test data for Feature #146 regression test...\n');

  const sql = postgres(connectionString);
  const db = drizzle(sql, { schema });

  try {
    // Delete program
    console.log(`Deleting program: ${programId}`);
    await db.delete(schema.programs).where(eq(schema.programs.id, programId));
    console.log('✅ Program deleted successfully');
    console.log(`Program URL (should now 404): http://localhost:3000/programs/${programId}\n`);

    // Delete user (will cascade delete candidate profile)
    console.log(`Deleting user: ${userId}`);
    await db.delete(schema.users).where(eq(schema.users.id, userId));
    console.log('✅ User and candidate deleted successfully');
    console.log(`Candidate URL (should now 404): http://localhost:3000/candidates/${userId}\n`);

    console.log('='.repeat(60));
    console.log('TEST DATA DELETED - READY FOR 404 VERIFICATION');
    console.log('='.repeat(60));
    console.log(`\nProgram ID: ${programId}`);
    console.log(`User ID: ${userId}`);
    console.log(`\nNext steps:`);
    console.log('1. Navigate to program URL (should show 404)');
    console.log('2. Navigate to candidate URL (should show 404)');
    console.log('\n');

  } catch (error) {
    console.error('❌ Error deleting test data:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
