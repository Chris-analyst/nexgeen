import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './db/schema';
import { users } from './db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/nexgeen';
const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function createTestUser() {
  const hashedPassword = await hash('testpass123', 10);

  const testUser = {
    email: 'feature18-test@example.com',
    password: hashedPassword,
    name: 'Feature 18 Test User',
    role: 'student' as const,
  };

  try {
    // Delete existing test user if any
    await db.delete(users).where(eq(users.email, testUser.email));

    // Create new test user
    const [user] = await db.insert(users).values(testUser).returning();
    console.log('Test user created:', user.id);
    console.log('Email:', testUser.email);
    console.log('Password: testpass123');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

createTestUser();
