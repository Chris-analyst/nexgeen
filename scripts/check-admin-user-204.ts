import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/nexgeen';

async function checkAdminUser() {
  const client = postgres(connectionString);
  const db: PostgresJsDatabase = drizzle(client, { schema });

  try {
    // Check for admin user
    const users = await db.select({
      id: schema.users.id,
      email: schema.users.email,
      role: schema.users.role,
    })
    .from(schema.users)
    .where(schema.users.role === 'admin');

    console.log('Admin users found:', users.length);
    users.forEach(user => {
      console.log(`- ${user.email} (ID: ${user.id})`);
    });

    if (users.length > 0) {
      return users[0];
    }
    return null;
  } finally {
    await client.end();
  }
}

checkAdminUser().then(user => {
  if (user) {
    console.log('\n✅ Admin user exists:', user.email);
  } else {
    console.log('\n❌ No admin user found');
  }
}).catch(console.error);
