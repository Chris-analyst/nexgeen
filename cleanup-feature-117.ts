/**
 * Clean up test data for Feature #117
 *
 * This script removes:
 * - Admin user (feature117-admin@test.com)
 * - Program with title "Feature 117 Test Program"
 * - All associated courses and enrollments
 */

import { db } from './lib/db/drizzle';
import { users, programs, courses, enrollments } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('🧹 Cleaning up test data for Feature #117...\n');

  try {
    // Find admin user
    const [adminUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'feature117-admin@test.com'))
      .limit(1);

    if (!adminUser) {
      console.log('ℹ️  No test admin user found. Nothing to clean up.');
      return;
    }

    console.log(`1️⃣ Found admin user: ${adminUser.email} (ID: ${adminUser.id})`);

    // Find test program
    const [testProgram] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'Feature 117 Test Program'))
      .limit(1);

    if (!testProgram) {
      console.log('ℹ️  No test program found. Nothing to clean up.');
      return;
    }

    console.log(`2️⃣ Found test program: ${testProgram.title} (ID: ${testProgram.id})`);

    // Delete enrollments for this program
    console.log('\n3️⃣ Deleting enrollments...');
    const enrollmentsDeleted = await db
      .delete(enrollments)
      .where(eq(enrollments.programId, testProgram.id));
    console.log(`✅ Enrollments deleted`);

    // Delete courses for this program
    console.log('\n4️⃣ Deleting courses...');
    const coursesDeleted = await db
      .delete(courses)
      .where(eq(courses.programId, testProgram.id));
    console.log(`✅ Courses deleted`);

    // Delete program
    console.log('\n5️⃣ Deleting program...');
    await db.delete(programs).where(eq(programs.id, testProgram.id));
    console.log(`✅ Program deleted`);

    // Delete admin user
    console.log('\n6️⃣ Deleting admin user...');
    await db.delete(users).where(eq(users.id, adminUser.id));
    console.log(`✅ Admin user deleted`);

    console.log('\n' + '='.repeat(70));
    console.log('✅ CLEANUP COMPLETE');
    console.log('='.repeat(70));
    console.log('\n✅ All test data for Feature #117 has been removed.\n');

  } catch (error) {
    console.error('❌ Error cleaning up test data:', error);
    process.exit(1);
  }
}

cleanupTestData()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
