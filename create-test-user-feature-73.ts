import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

const timestamp = Date.now();
const email = `feature73-test-${timestamp}@nexgeen.test`;
const password = 'test123456';

async function createTestUser() {
  const passwordHash = await hash(password, 10);

  const [user] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name: `Feature 73 Test User ${timestamp}`,
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log('✅ Test user created:');
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}`);
  console.log(`   User ID: ${user.id}`);
  console.log(`   Name: ${user.name}`);

  process.exit(0);
}

createTestUser().catch(console.error);
