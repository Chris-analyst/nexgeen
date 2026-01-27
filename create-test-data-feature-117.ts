/**
 * Create test data for Feature #117: Course reordering updates database
 *
 * This script creates:
 * - A test admin user
 * - A test program with 3 courses
 * - Courses have specific orderIndex values to test reordering
 */

import { db } from './lib/db/drizzle';
import { users, programs, courses, enrollments } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestData() {
  console.log('🔧 Creating test data for Feature #117...\n');

  try {
    // 1. Create admin user
    console.log('1️⃣ Creating admin user...');
    const hashedPassword = await hash('testpass123', 10);

    const [adminUser] = await db
      .insert(users)
      .values({
        email: 'feature117-admin@test.com',
        passwordHash: hashedPassword,
        name: 'Feature 117 Admin',
        role: 'admin',
        emailVerified: true,
      })
      .returning();

    console.log(`✅ Admin user created: ${adminUser.email} (ID: ${adminUser.id})`);

    // 2. Create program
    console.log('\n2️⃣ Creating test program...');
    const [program] = await db
      .insert(programs)
      .values({
        title: 'Feature 117 Test Program',
        description: 'Test program for course reordering verification',
        level: 'beginner',
        durationHours: 30,
        language: 'english',
        price: 29900, // $299.00
        instructorName: 'Test Instructor',
        instructorBio: 'Test instructor bio',
        instructorAvatar: 'https://example.com/avatar.jpg',
        published: true,
      })
      .returning();

    console.log(`✅ Program created: ${program.title} (ID: ${program.id})`);

    // 3. Create 3 courses with specific order
    console.log('\n3️⃣ Creating 3 courses with initial order...');

    const [course1] = await db
      .insert(courses)
      .values({
        programId: program.id,
        title: 'Feature 117 - Course 1 (First)',
        description: 'This is the first course in the initial order',
        durationMinutes: 60,
        orderIndex: 0, // First position
        level: 'beginner',
        category: 'other',
        language: 'english',
      })
      .returning();

    console.log(`✅ Course 1 created: ${course1.title} (orderIndex: ${course1.orderIndex})`);

    const [course2] = await db
      .insert(courses)
      .values({
        programId: program.id,
        title: 'Feature 117 - Course 2 (Second)',
        description: 'This is the second course in the initial order',
        durationMinutes: 90,
        orderIndex: 1, // Second position
        level: 'intermediate',
        category: 'other',
        language: 'english',
      })
      .returning();

    console.log(`✅ Course 2 created: ${course2.title} (orderIndex: ${course2.orderIndex})`);

    const [course3] = await db
      .insert(courses)
      .values({
        programId: program.id,
        title: 'Feature 117 - Course 3 (Third)',
        description: 'This is the third course in the initial order',
        durationMinutes: 120,
        orderIndex: 2, // Third position
        level: 'advanced',
        category: 'other',
        language: 'english',
      })
      .returning();

    console.log(`✅ Course 3 created: ${course3.title} (orderIndex: ${course3.orderIndex})`);

    // 4. Enroll admin in program (so they can test student view)
    console.log('\n4️⃣ Enrolling admin in program...');
    await db.insert(enrollments).values({
      userId: adminUser.id,
      programId: program.id,
      status: 'active',
      progressPercentage: 0,
      enrolledAt: new Date(),
    });

    console.log('✅ Admin enrolled in program');

    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('✅ TEST DATA CREATED SUCCESSFULLY\n');
    console.log('📧 ADMIN LOGIN:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Password: testpass123\n`);
    console.log('📚 PROGRAM DETAILS:');
    console.log(`   Program ID: ${program.id}`);
    console.log(`   Title: ${program.title}\n`);
    console.log('🎯 INITIAL COURSE ORDER:');
    console.log(`   1. ${course1.title} (orderIndex: ${course1.orderIndex})`);
    console.log(`   2. ${course2.title} (orderIndex: ${course2.orderIndex})`);
    console.log(`   3. ${course3.title} (orderIndex: ${course3.orderIndex})\n`);
    console.log('🔗 CURRICULUM EDIT URL:');
    console.log(`   http://localhost:3000/admin/programs/${program.id}/curriculum\n`);
    console.log('🔗 PROGRAM VIEW URL:');
    console.log(`   http://localhost:3000/programs/${program.id}\n`);
    console.log('='.repeat(70));
    console.log('\n✅ Ready for Feature #117 testing!\n');

  } catch (error) {
    console.error('❌ Error creating test data:', error);
    process.exit(1);
  }
}

createTestData()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
