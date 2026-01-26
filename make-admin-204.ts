import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';

const connectionString = process.env.POSTGRES_URL || 'postgresql://neondb_owner:npg_g38dNtuWiCKB@ep-young-pond-ae809c0e-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function makeUserAdmin() {
  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  try {
    // Find the user by email
    const users = await db.select({
      id: schema.users.id,
      email: schema.users.email,
      role: schema.users.role,
    })
    .from(schema.users)
    .where(schema.users.email === 'testadmin204@example.com')
    .limit(1);

    if (users.length === 0) {
      console.log('❌ User not found');
      return;
    }

    const user = users[0];
    console.log('Found user:', user);

    // Update to admin role
    await db.update(schema.users)
      .set({ role: 'admin' })
      .where(schema.users.id === user.id);

    console.log('✅ User updated to admin role');

    // Verify
    const updated = await db.select({
      id: schema.users.id,
      email: schema.users.email,
      role: schema.users.role,
    })
    .from(schema.users)
    .where(schema.users.id === user.id);

    console.log('Updated user:', updated[0]);
  } finally {
    await client.end();
  }
}

makeUserAdmin().catch(console.error);
