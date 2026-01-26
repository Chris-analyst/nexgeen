import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUsersForFeature143() {
  const passwordHash = await hash('test123', 10);

  // Create admin user
  const admin = await db.insert(users).values({
    email: 'feature143-admin@nexgeen.test',
    name: 'Feature 143 Admin User',
    passwordHash,
    role: 'admin',
    emailVerified: true,
  }).returning();

  console.log('Created admin user:');
  console.log('- Email: feature143-admin@nexgeen.test');
  console.log('- Password: test123');
  console.log('- ID:', admin[0].id);
  console.log('- Role: admin');

  // Create student user
  const student = await db.insert(users).values({
    email: 'feature143-student@nexgeen.test',
    name: 'Feature 143 Student User',
    passwordHash,
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('\nCreated student user:');
  console.log('- Email: feature143-student@nexgeen.test');
  console.log('- Password: test123');
  console.log('- ID:', student[0].id);
  console.log('- Role: student');
}

createTestUsersForFeature143().catch(console.error);
