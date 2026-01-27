import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../lib/db/schema';
import bcrypt from 'bcryptjs';

const connectionString = process.env.POSTGRES_URL || 'postgresql://neondb_owner:npg_g38dNtuWiCKB@ep-young-pond-ae809c0e-pooler.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require';

async function createEmptyStateUser() {
  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  const email = 'feature_80_empty_test@example.com';
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  // Check if user exists
  const existing = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });

  if (existing) {
    console.log('User already exists:', {
      id: existing.id,
      email: existing.email,
      name: existing.name,
    });
    await client.end();
    return existing;
  }

  // Create new user with no enrollments
  const newUser = await db.insert(schema.users).values({
    email,
    passwordHash: hashedPassword,
    name: 'Empty State Test User',
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('Created user with no enrollments:', newUser[0]);
  await client.end();
  return newUser[0];
}

createEmptyStateUser()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
