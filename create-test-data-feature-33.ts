import { config } from 'dotenv';
import { hash } from 'bcryptjs';
import { drizzle } from 'drizzle-orm';
import { neon } from '@neondatabase/serverless';
import * as schema from './db/schema';

config();

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function createTestData() {
  try {
    // Create admin user
    const hashedPassword = await hash('Test1234!', 10);
    const admin = await db.insert(schema.users).values({
      email: 'admin-feature-33-test@example.com',
      password: hashedPassword,
      name: 'Feature 33 Test Admin',
      role: 'admin',
    }).returning();

    console.log('Created admin:', admin[0].id);

    // Create a test program to delete
    const program = await db.insert(schema.programs).values({
      title: 'Feature 33 Test Program - TO DELETE',
      description: 'This program is for testing admin delete confirmation',
      price: 99,
      duration: '4 weeks',
      level: 'beginner',
    }).returning();

    console.log('Created test program:', program[0].id);
    console.log('Program ID:', program[0].id);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createTestData();
