import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

const connectionString = process.env.POSTGRES_URL || 'postgresql://neondb_owner:npg_g38dNtuWiCKB@ep-young-pond-ae809c0e-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function findUser() {
  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  try {
    // Search for the new user
    const users = await db.select({
      id: schema.users.id,
      email: schema.users.email,
      role: schema.users.role,
      name: schema.users.name,
    })
    .from(schema.users)
    .where(or(
      eq(schema.users.email, 'testadmin204@example.com'),
      eq(schema.users.name, 'Feature 204 Admin')
    ));

    console.log('Users found:', users.length);
    users.forEach(user => {
      console.log(`- ${user.email} (${user.name}) - Role: ${user.role}`);
    });

    if (users.length > 0) {
      // Update first user to admin
      await db.update(schema.users)
        .set({ role: 'admin' })
        .where(eq(schema.users.id, users[0].id));

      console.log('✅ Updated to admin role');

      // Verify
      const updated = await db.select({
        id: schema.users.id,
        email: schema.users.email,
        role: schema.users.role,
      })
      .from(schema.users)
      .where(eq(schema.users.id, users[0].id));

      console.log('Updated user:', updated[0]);
    } else {
      console.log('❌ User not found');
    }
  } finally {
    await client.end();
  }
}

findUser().catch(console.error);
