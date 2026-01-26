import { db } from './lib/db/drizzle';
import { users, programs, enrollments, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestEnrollments() {
  console.log('Creating test enrollments for Feature #250...');

  // Create test admin
  const adminEmail = 'admin-250@example.com';
  const [existingAdmin] = await db.select().from(users).where(eq(users.email, adminEmail));

  if (!existingAdmin) {
    await db.insert(users).values({
      email: adminEmail,
      name: 'Feature 250 Admin',
      passwordHash: '$2b$10$8vse.jkGekUzsYUvX7fiZeIwb9xINE5bONZniRyCDAGNSHQ77FSBy', // hash for 'password123'
      role: 'admin',
      emailVerified: true,
    });
    console.log('✓ Created admin:', adminEmail);
  } else {
    console.log('✓ Admin already exists:', adminEmail);
  }

  // Create test students
  const testStudents = [
    { email: 'student-250-1@example.com', name: 'Alice Johnson' },
    { email: 'student-250-2@example.com', name: 'Bob Smith' },
    { email: 'student-250-3@example.com', name: 'Carol Williams' },
    { email: 'student-250-4@example.com', name: 'David Brown' },
  ];

  const studentIds: string[] = [];

  for (const student of testStudents) {
    const [existing] = await db.select().from(users).where(eq(users.email, student.email));
    if (!existing) {
      const [newStudent] = await db.insert(users).values({
        email: student.email,
        name: student.name,
        passwordHash: '$2b$10$8vse.jkGekUzsYUvX7fiZeIwb9xINE5bONZniRyCDAGNSHQ77FSBy',
        role: 'student',
        emailVerified: true,
      }).returning();
      studentIds.push(newStudent.id);
      console.log('✓ Created student:', student.email);
    } else {
      studentIds.push(existing.id);
      console.log('✓ Student already exists:', student.email);
    }
  }

  // Create test programs
  const testPrograms = [
    { title: 'Full Stack Development 250', type: 'self_paced' as const },
    { title: 'Data Science Bootcamp 250', type: 'instructor_led' as const },
  ];

  const programIds: string[] = [];

  for (const program of testPrograms) {
    const [existing] = await db.select().from(programs).where(eq(programs.title, program.title));
    if (!existing) {
      const [newProgram] = await db.insert(programs).values({
        title: program.title,
        description: 'Test program for Feature #250',
        type: program.type,
        selfPacedPrice: '99.99',
        instructorLedPrice: '199.99',
        isPublished: true,
      }).returning();

      // Add a course and lessons
      const [course] = await db.insert(courses).values({
        programId: newProgram.id,
        title: 'Introduction',
        description: 'Introductory course',
        durationMinutes: 60,
        orderIndex: 0,
      }).returning();

      await db.insert(lessons).values({
        courseId: course.id,
        title: 'Lesson 1',
        content: 'Content for lesson 1',
        durationMinutes: 30,
        orderIndex: 0,
      });

      programIds.push(newProgram.id);
      console.log('✓ Created program:', program.title);
    } else {
      programIds.push(existing.id);
      console.log('✓ Program already exists:', program.title);
    }
  }

  // Create enrollments with different statuses and progress
  const enrollmentData = [
    { studentIdx: 0, programIdx: 0, status: 'active' as const, progress: 25 },
    { studentIdx: 1, programIdx: 0, status: 'active' as const, progress: 50 },
    { studentIdx: 2, programIdx: 0, status: 'completed' as const, progress: 100 },
    { studentIdx: 3, programIdx: 1, status: 'active' as const, progress: 75 },
  ];

  for (const enrollment of enrollmentData) {
    const studentId = studentIds[enrollment.studentIdx];
    const programId = programIds[enrollment.programIdx];

    const [existing] = await db.select().from(enrollments).where(
      eq(enrollments.userId, studentId)
    );

    if (!existing || existing.every(e => e.programId !== programId)) {
      await db.insert(enrollments).values({
        userId: studentId,
        programId: programId,
        status: enrollment.status,
        progressPercentage: enrollment.progress,
        completedAt: enrollment.status === 'completed' ? new Date() : null,
      });
      console.log(`✓ Created enrollment: student ${enrollment.studentIdx + 1} → program ${enrollment.programIdx + 1}`);
    } else {
      console.log(`✓ Enrollment already exists: student ${enrollment.studentIdx + 1} → program ${enrollment.programIdx + 1}`);
    }
  }

  console.log('\n✅ Test data creation complete!');
  console.log('\nAdmin credentials:');
  console.log('  Email:', adminEmail);
  console.log('  Password: password123');
  console.log('\nStudents created:', testStudents.length);
  console.log('Programs created:', testPrograms.length);
  console.log('Enrollments created:', enrollmentData.length);

  process.exit(0);
}

createTestEnrollments().catch(console.error);
