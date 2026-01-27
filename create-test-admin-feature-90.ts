import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestAdmin() {
  const email = 'feature256900@test.com';
  const password = 'TestPassword123!';
  const name = 'Feature 90 Test Admin';

  try {
    // Check if user exists
    const existing = await db
      .select()
      .from(users)
      .where((users) => users.email === email);

    if (existing.length > 0) {
      console.log('✅ Admin user already exists:', email);
      console.log('User ID:', existing[0].id);
      process.exit(0);
    }

    // Hash password
    const passwordHash = await hash(password, 10);

    // Create admin user
    const [newUser] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        name,
        role: 'admin',
        emailVerified: true,
      })
      .returning();

    console.log('✅ Admin user created successfully!');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('User ID:', newUser.id);
    console.log('Role: admin');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
}

createTestAdmin();
