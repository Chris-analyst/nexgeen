import { config } from 'dotenv';
import { hash } from 'bcryptjs';

config();

async function createAdmin() {
  const { db } = await import('./lib/db/drizzle');
  const { users } = await import('./lib/db/schema');
  const { eq } = await import('drizzle-orm');

  const hashedPassword = await hash('AdminPassword123!', 10);

  const adminEmail = `test_admin_reset_${Date.now()}@example.com`;

  const adminUser = {
    email: adminEmail,
    passwordHash: hashedPassword,
    name: 'Admin Reset Test',
    role: 'admin',
  };

  console.log('Creating admin user:', adminEmail);

  try {
    const [user] = await db
      .insert(users)
      .values(adminUser)
      .returning();

    console.log('✅ Admin user created:', user.id);
    console.log('Email:', adminEmail);
    console.log('Password: AdminPassword123!');
    console.log('Role: admin');

    return { user, email: adminEmail, password: 'AdminPassword123!' };
  } catch (error: any) {
    if (error.code === '23505') {
      console.log('⚠️  Admin already exists, fetching...');
      const [existing] = await db
        .select()
        .from(users)
        .where(eq(users.email, adminEmail));

      if (existing) {
        console.log('✅ Using existing admin:', existing.id);
        return { user: existing, email: adminEmail, password: 'AdminPassword123!' };
      }
    }
    throw error;
  }
}

createAdmin()
  .then((data) => {
    console.log('\n=== ADMIN CREDENTIALS ===');
    console.log('Email:', data.email);
    console.log('Password:', data.password);
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
