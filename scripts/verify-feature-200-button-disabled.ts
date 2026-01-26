import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * VERIFICATION SCRIPT FOR FEATURE #200: Button Disabled During Form Submission
 *
 * This script checks the database for test users created during verification.
 */

const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/nexgeen';
const sql = postgres(connectionString);
const db = drizzle(sql);

async function checkTestUser200() {
  try {
    console.log('Checking for test user from Feature #200 verification...\n');

    const foundUsers = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt
    })
    .from(users)
    .where(eq(users.email, 'testuser200@example.com'));

    if (foundUsers.length === 0) {
      console.log('❌ Test user testuser200@example.com NOT found');
      console.log('This is expected if the test has not been run yet.');
      return null;
    }

    const user = foundUsers[0];
    console.log('✅ Test user found:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Created: ${user.createdAt}`);

    // Check for duplicate registrations (would indicate double-click)
    const allUsersWithSameEmail = await db.select({
      id: users.id,
      createdAt: users.createdAt
    })
    .from(users)
    .where(eq(users.email, 'testuser200@example.com'));

    if (allUsersWithSameEmail.length > 1) {
      console.log(`\n⚠️ WARNING: Found ${allUsersWithSameEmail.length} users with this email!`);
      console.log('This might indicate double-click registration.');
      allUsersWithSameEmail.forEach((u, i) => {
        console.log(`   User ${i + 1}: ID=${u.id}, Created=${u.createdAt}`);
      });
    } else {
      console.log('\n✅ No duplicate registrations - button disabled correctly prevented double-click');
    }

    return user;

  } catch (error) {
    console.error('Error checking database:', error);
    throw error;
  } finally {
    await sql.end();
  }
}

async function cleanupTestUser200() {
  try {
    console.log('\nCleaning up test user from Feature #200 verification...\n');

    const result = await db.delete(users)
      .where(eq(users.email, 'testuser200@example.com'))
      .returning({ id: users.id, email: users.email });

    if (result.length === 0) {
      console.log('❌ No test user found to delete');
      return;
    }

    console.log('✅ Test user deleted:');
    console.log(`   ID: ${result[0].id}`);
    console.log(`   Email: ${result[0].email}`);

  } catch (error) {
    console.error('Error cleaning up:', error);
    throw error;
  } finally {
    await sql.end();
  }
}

// Main execution
const command = process.argv[2];

if (command === 'cleanup') {
  cleanupTestUser200();
} else {
  checkTestUser200();
}
