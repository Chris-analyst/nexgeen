// Cleanup test data for Feature #30 XSS protection test
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { eq } from 'drizzle-orm';

const client = postgres(process.env.DATABASE_URL || '');
const db = drizzle(client, { schema });

async function cleanupFeature30() {
  console.log('Cleaning up Feature #30 test data...');

  try {
    // Find test user
    const users = await db.select()
      .from(schema.users)
      .where(eq(schema.users.email, 'xss-test-feature30@example.com'))
      .limit(1);

    if (users.length > 0) {
      const user = users[0];

      // Delete candidate profile
      await db.delete(schema.candidateProfiles)
        .where(eq(schema.candidateProfiles.userId, user.id));
      console.log('✅ Deleted candidate profile');

      // Delete user
      await db.delete(schema.users)
        .where(eq(schema.users.id, user.id));
      console.log('✅ Deleted test user');
    } else {
      console.log('ℹ️  No test user found');
    }

    console.log('\n✅ Feature #30 cleanup complete');
  } catch (error) {
    console.error('❌ Cleanup error:', error);
  } finally {
    await client.end();
  }
}

cleanupFeature30();
