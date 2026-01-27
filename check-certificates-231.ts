import { db } from './lib/db/drizzle';
import { certificates, users, enrollments, programs, courses, lessons, lessonCompletions } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';

async function createTestUserWithCertificate() {
  console.log('Creating test user with certificate...');

  const email = 'test-cert-231@nexgeen.test';
  const password = 'Test123456!';
  const passwordHash = await hashPassword(password);

  // Check if user exists
  const existingUsers = await db.select().from(users).where(eq(users.email, email));
  let user;

  if (existingUsers.length > 0) {
    console.log('User already exists, using existing user');
    user = existingUsers[0];
  } else {
    // Create test user
    const [newUser] = await db.insert(users).values({
      email: email,
      passwordHash: passwordHash,
      role: 'student',
      name: 'Test Certificate User'
    }).returning();
    user = newUser;
    console.log(`Created user: ${email}`);
  }

  // Get or create a program with courses and lessons
  const existingPrograms = await db.select().from(programs).limit(1);
  let program;

  if (existingPrograms.length === 0) {
    const [newProgram] = await db.insert(programs).values({
      title: 'Test Certificate Program',
      slug: 'test-cert-program',
      description: 'Test program for certificate verification',
      type: 'self_paced',
      selfPacedPrice: '99.00',
      instructorLedPrice: '199.00',
      duration: '4 weeks',
      level: 'Beginner'
    }).returning();
    program = newProgram;
    console.log(`Created program: ${program.title}`);

    // Create a course
    const [newCourse] = await db.insert(courses).values({
      programId: program.id,
      title: 'Test Certificate Course',
      slug: 'test-cert-course',
      description: 'Test course',
      order: 1
    }).returning();
    console.log(`Created course: ${newCourse.title}`);

    // Create a lesson
    const [newLesson] = await db.insert(lessons).values({
      courseId: newCourse.id,
      title: 'Test Certificate Lesson',
      slug: 'test-cert-lesson',
      content: 'Test content',
      order: 1,
      duration: 30
    }).returning();
    console.log(`Created lesson: ${newLesson.title}`);

    // Create enrollment
    const [newEnrollment] = await db.insert(enrollments).values({
      userId: user.id,
      programId: program.id,
      status: 'active',
      progress: 100
    }).returning();
    console.log(`Created enrollment`);

    // Mark lesson as completed
    await db.insert(lessonCompletions).values({
      userId: user.id,
      lessonId: newLesson.id,
      completedAt: new Date('2025-01-15T10:30:00Z')
    });
    console.log(`Marked lesson as completed`);

  } else {
    program = existingPrograms[0];
    console.log(`Using existing program: ${program.title}`);
  }

  // Create a certificate with a specific completion date
  const completionDate = new Date('2025-01-15T10:30:00Z');

  // Delete existing certificates for this user
  await db.delete(certificates).where(eq(certificates.userId, user.id));
  console.log('Deleted existing certificates');

  const [newCert] = await db.insert(certificates).values({
    userId: user.id,
    programId: program.id,
    issuedAt: completionDate,
    certificateUrl: '/certificates/test-cert-231.pdf'
  }).returning();
  console.log(`Created certificate with issuedAt: ${completionDate.toISOString()}`);

  console.log('\n=== TEST USER CREDENTIALS ===');
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  console.log(`Role: ${user.role}`);
  console.log(`Certificate Issued Date: ${completionDate.toISOString()}`);
  console.log('=============================\n');

  return { user, certificate: newCert };
}

createTestUserWithCertificate()
  .then(() => {
    console.log('Setup complete!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
