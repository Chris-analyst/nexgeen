import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestAdmin() {
  const email = 'test-feature-167-admin@example.com';
  const password = await hash('test123', 10);

  try {
    // Check if user exists
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      console.log('✅ Admin user already exists:', email);
      console.log('   ID:', existing.id);
      console.log('   Role:', existing.role);
      process.exit(0);
    }

    // Create admin user
    const [newUser] = await db
      .insert(users)
      .values({
        email,
        name: 'Test Feature 167 Admin',
        passwordHash: password,
        role: 'admin',
      })
      .returning();

    console.log('✅ Created admin user for Feature #167 testing:');
    console.log('   Email:', email);
    console.log('   Password: test123');
    console.log('   ID:', newUser.id);
    console.log('   Role:', newUser.role);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
}

createTestAdmin();
