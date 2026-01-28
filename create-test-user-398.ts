import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import 'dotenv/config';

async function createTestUser() {
  console.log('🔄 Creating test user for Feature #398 testing...');

  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('POSTGRES_URL environment variable is not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  try {
    const email = 'test-feature-398@example.com';
    const password = 'password123'; // Will be hashed

    // Check if user exists
    const existing = await client`
      SELECT id, email
      FROM users
      WHERE email = ${email}
    `;

    if (existing.length > 0) {
      console.log(`✅ Test user already exists: ${email}`);
      console.log(`   User ID: ${existing[0].id}`);
      return;
    }

    // Create user
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 10);

    const [user] = await client`
      INSERT INTO users (email, "passwordHash", name, role, "emailVerified")
      VALUES (${email}, ${passwordHash}, 'Test User 398', 'student', true)
      RETURNING id, email
    `;

    console.log(`✅ Created test user:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`   User ID: ${user.id}`);

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

createTestUser().catch(console.error);
