import { db } from '../lib/db/drizzle';
import { users, programs, courses, lessons } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function setupFeature70Test() {
  console.log('Setting up test data for Feature #70...');

  try {
    // Create test admin user
    console.log('\n1. Creating test admin user...');
    const [existingAdmin] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'admin_feature_70@test.com'))
      .limit(1);

    let adminId: string;
    if (existingAdmin) {
      adminId = existingAdmin.id!;
      console.log('   Admin user already exists:', adminId);
    } else {
      const bcrypt = await import('bcryptjs');
      const passwordHash = await bcrypt.hash('password123', 10);

      const [newAdmin] = await db
        .insert(users)
        .values({
          email: 'admin_feature_70@test.com',
          passwordHash,
          name: 'Feature 70 Admin',
          role: 'admin',
          emailVerified: true,
        })
        .returning();

      adminId = newAdmin.id!;
      console.log('   ✓ Admin user created:', adminId);
    }

    // Create test program
    console.log('\n2. Creating test program...');
    const [existingProgram] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'Feature 70 Test Program'))
      .limit(1);

    let programId: string;
    if (existingProgram) {
      programId = existingProgram.id!;
      console.log('   Program already exists:', programId);
    } else {
      const [newProgram] = await db
        .insert(programs)
        .values({
          title: 'Feature 70 Test Program',
          description: 'Test program for verifying course and lesson order persistence',
          selfPacedPrice: '99.99',
          instructorLedPrice: '199.99',
          type: 'self_paced',
          isPublished: true,
          isFeatured: false,
        })
        .returning();

      programId = newProgram.id!;
      console.log('   ✓ Program created:', programId);
    }

    // Create 3 test courses with specific order
    console.log('\n3. Creating test courses...');

    // Clean up existing courses for this program
    const existingCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, programId));

    for (const course of existingCourses) {
      await db.delete(lessons).where(eq(lessons.courseId, course.id));
      await db.delete(courses).where(eq(courses.id, course.id));
    }
    console.log('   Cleaned up existing courses');

    const [course1] = await db
      .insert(courses)
      .values({
        programId,
        title: 'Course 1 - Introduction',
        description: 'First course in order',
        durationMinutes: 60,
        orderIndex: 0,
        level: 'beginner',
        category: 'other',
        language: 'english',
      })
      .returning();

    const [course2] = await db
      .insert(courses)
      .values({
        programId,
        title: 'Course 2 - Intermediate',
        description: 'Second course in order',
        durationMinutes: 90,
        orderIndex: 1,
        level: 'intermediate',
        category: 'other',
        language: 'english',
      })
      .returning();

    const [course3] = await db
      .insert(courses)
      .values({
        programId,
        title: 'Course 3 - Advanced',
        description: 'Third course in order',
        durationMinutes: 120,
        orderIndex: 2,
        level: 'advanced',
        category: 'other',
        language: 'english',
      })
      .returning();

    console.log('   ✓ Course 1 created:', course1.id, 'order:', course1.orderIndex);
    console.log('   ✓ Course 2 created:', course2.id, 'order:', course2.orderIndex);
    console.log('   ✓ Course 3 created:', course3.id, 'order:', course3.orderIndex);

    // Create lessons for Course 2 (to test lesson reordering)
    console.log('\n4. Creating test lessons for Course 2...');

    const [lesson1] = await db
      .insert(lessons)
      .values({
        courseId: course2.id!,
        title: 'Lesson 2.1 - First Lesson',
        content: 'Content for lesson 2.1',
        durationMinutes: 30,
        orderIndex: 0,
      })
      .returning();

    const [lesson2] = await db
      .insert(lessons)
      .values({
        courseId: course2.id!,
        title: 'Lesson 2.2 - Second Lesson',
        content: 'Content for lesson 2.2',
        durationMinutes: 45,
        orderIndex: 1,
      })
      .returning();

    const [lesson3] = await db
      .insert(lessons)
      .values({
        courseId: course2.id!,
        title: 'Lesson 2.3 - Third Lesson',
        content: 'Content for lesson 2.3',
        durationMinutes: 60,
        orderIndex: 2,
      })
      .returning();

    console.log('   ✓ Lesson 2.1 created:', lesson1.id, 'order:', lesson1.orderIndex);
    console.log('   ✓ Lesson 2.2 created:', lesson2.id, 'order:', lesson2.orderIndex);
    console.log('   ✓ Lesson 2.3 created:', lesson3.id, 'order:', lesson3.orderIndex);

    console.log('\n✅ Setup complete!');
    console.log('\nTest Data:');
    console.log('Admin Email:', 'admin_feature_70@test.com');
    console.log('Admin Password:', 'password123');
    console.log('Program ID:', programId);
    console.log('Program Title:', 'Feature 70 Test Program');
    console.log('Courses:', 3, 'created with orderIndex 0, 1, 2');
    console.log('Lessons in Course 2:', 3, 'created with orderIndex 0, 1, 2');
    console.log('\nNext Steps:');
    console.log('1. Login as admin');
    console.log('2. Navigate to: /admin/programs/' + programId + '/curriculum');
    console.log('3. Reorder courses and lessons');
    console.log('4. Save changes');
    console.log('5. Verify order persists in database');
  } catch (error) {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  }
}

setupFeature70Test().then(() => {
  console.log('\nDone!');
  process.exit(0);
});
