import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../lib/db/schema';

const connectionString = process.env.POSTGRES_URL || 'postgresql://neondb_owner:npg_g38dNtuWiCKB@ep-young-pond-ae809c0e-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function cleanupFeature80() {
  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  const email = 'feature_80_empty_test@example.com';

  // Delete the test user
  const deleted = await db.delete(schema.users)
    .where((users, { eq }) => eq(users.email, email))
    .returning();

  if (deleted.length > 0) {
    console.log('Deleted test user:', deleted[0].email);
  } else {
    console.log('No user found with email:', email);
  }

  await client.end();
}

cleanupFeature80()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
