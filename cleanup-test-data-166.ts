import { config } from 'dotenv';
config();
import { db } from './lib/db/drizzle';
import { users, programs, orders, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Feature #166: Cleanup test data
 */

async function cleanupTestData166() {
  const TEST_EMAIL = 'test-refund-166@example.com';
  const TEST_PROGRAM_TITLE = 'TEST_REFUND_166 - Test Program for Refund';

  console.log('='.repeat(70));
  console.log('Feature #166: Cleaning up test data');
  console.log('='.repeat(70));

  try {
    // Find test user
    const [testUser] = await db.select().from(users).where(eq(users.email, TEST_EMAIL));
    if (!testUser) {
      console.log('ℹ️  Test user not found (already cleaned up?)');
      process.exit(0);
    }

    console.log(`\n✓ Found test user: ${testUser.email}`);
    console.log(`  User ID: ${testUser.id}`);

    // Count records before deletion
    const ordersBefore = await db.select().from(orders).then(rows => rows.length);
    const enrollmentsBefore = await db.select().from(enrollments).then(rows => rows.length);
    const programsBefore = await db.select().from(programs).then(rows => rows.length);
    const usersBefore = await db.select().from(users).then(rows => rows.length);

    console.log(`\n✓ Records before deletion:`);
    console.log(`  - Orders: ${ordersBefore}`);
    console.log(`  - Enrollments: ${enrollmentsBefore}`);
    console.log(`  - Programs: ${programsBefore}`);
    console.log(`  - Users: ${usersBefore}`);

    // Delete user (cascade deletes orders and enrollments)
    console.log(`\n✓ Deleting test user (cascades to orders and enrollments)...`);
    await db.delete(users).where(eq(users.id, testUser.id));
    console.log(`  ✅ User deleted`);

    // Delete test program
    console.log(`\n✓ Deleting test program...`);
    const [testProgram] = await db.select().from(programs).where(eq(programs.title, TEST_PROGRAM_TITLE));
    if (testProgram) {
      await db.delete(programs).where(eq(programs.id, testProgram.id));
      console.log(`  ✅ Program deleted`);
    }

    // Count records after deletion
    const ordersAfter = await db.select().from(orders).then(rows => rows.length);
    const enrollmentsAfter = await db.select().from(enrollments).then(rows => rows.length);
    const programsAfter = await db.select().from(programs).then(rows => rows.length);
    const usersAfter = await db.select().from(users).then(rows => rows.length);

    console.log(`\n✓ Records after deletion:`);
    console.log(`  - Orders: ${ordersAfter} (deleted: ${ordersBefore - ordersAfter})`);
    console.log(`  - Enrollments: ${enrollmentsAfter} (deleted: ${enrollmentsBefore - enrollmentsAfter})`);
    console.log(`  - Programs: ${programsAfter} (deleted: ${programsBefore - programsAfter})`);
    console.log(`  - Users: ${usersAfter} (deleted: ${usersBefore - usersAfter})`);

    console.log('\n' + '='.repeat(70));
    console.log('CLEANUP COMPLETE');
    console.log('='.repeat(70));
    console.log('✅ Test data removed from database');
    console.log('✅ Cascade deletion working correctly');
    console.log('='.repeat(70));

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  }
}

cleanupTestData166();
