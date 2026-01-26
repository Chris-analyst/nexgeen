import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';

config({ path: '.env' });

const client = postgres(process.env.DATABASE_URL!);
const db = drizzle(client, { schema });

async function createTestUser() {
  // Check if user exists
  const existing = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, 'testuser26@example.com')
  });

  if (existing) {
    console.log('Test user already exists');
    return existing;
  }

  // Create test user
  const bcrypt = await import('bcryptjs');
  const hashedPassword = await bcrypt.hash('password123', 10);

  const newUser = await db.insert(schema.users).values({
    email: 'testuser26@example.com',
    password: hashedPassword,
    name: 'Test User 26 Original',
    role: 'student'
  }).returning();

  console.log('Test user created:', newUser[0].id);
  return newUser[0];
}

createTestUser().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
