import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestUser410() {
  console.log('Creating test user for Feature #410 verification...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  try {
    const [user] = await db
      .insert(users)
      .values({
        name: 'Feature 410 Test User',
        email: 'feature410@test.com',
        passwordHash: hashedPassword,
        role: 'student',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    console.log('✓ Created test user:', user.email);
    console.log('  User ID:', user.id);
    console.log('  Password: password123');
    console.log('\nYou can now sign in with these credentials.');
  } catch (error: any) {
    if (error.code === '23505') {
      console.log('✓ Test user already exists: feature410@test.com');
      console.log('  Password: password123');
    } else {
      console.error('✗ Error creating test user:', error);
    }
  }

  process.exit(0);
}

createTestUser410();
