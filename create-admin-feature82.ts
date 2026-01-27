import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createAdmin() {
  const timestamp = Date.now();
  const email = `feature82-admin-${timestamp}@nexgeen.test`;
  const password = 'Admin123!';

  try {
    // Check if user already exists
    const existing = await db.select().from(users).where(eq(users.email, email));

    if (existing.length > 0) {
      console.log('Admin already exists:', email);
      console.log('Password:', password);
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const result = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    console.log('Admin created successfully!');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('User ID:', result[0].id);
  } catch (error) {
    console.error('Error creating admin:', error);
  }

  process.exit(0);
}

createAdmin();
