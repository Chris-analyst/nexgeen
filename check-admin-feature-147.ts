import { drizzle } from 'drizzle-orm/node-postgres';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import pg from 'pg';

const { Client } = pg;

const pgClient = new Client({ connectionString: process.env.DATABASE_URL });
await pgClient.connect();
const db = drizzle(pgClient);

const user = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com'));
if (user.length > 0) {
  console.log('Found admin user:', user[0].email, '| Role:', user[0].role);
} else {
  console.log('No admin user found');
}

await pgClient.end();
