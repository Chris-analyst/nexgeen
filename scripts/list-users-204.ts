import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';

const connectionString = process.env.POSTGRES_URL || 'postgresql://neondb_owner:npg_g38dNtuWiCKB@ep-young-pond-ae809c0e-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function listUsers() {
  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  try {
    // List all users
    const users = await db.select({
      id: schema.users.id,
      email: schema.users.email,
      role: schema.users.role,
      name: schema.users.name,
    })
    .from(schema.users)
    .limit(10);

    console.log('Users found:', users.length);
    users.forEach(user => {
      console.log(`- ${user.email} (${user.name}) - Role: ${user.role}`);
    });
  } finally {
    await client.end();
  }
}

listUsers().catch(console.error);
