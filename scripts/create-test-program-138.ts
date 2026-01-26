import { db } from '@/lib/db/drizzle';
import { programs, courses, lessons } from '@/lib/db/schema';

/**
 * Create test data for Feature #138: Accordion state persistence
 * This creates:
 * - 1 program with courses and lessons
 * - Multiple courses (to test accordion expand/collapse)
 * - Multiple lessons per course
 */

async function createTestData() {
  console.log('=== Creating Test Data for Feature #138 ===\n');

  // 1. Create a test program
  console.log('1. Creating test program...');
  const [program] = await db
    .insert(programs)
    .values({
      title: 'Full-Stack Web Development - FEATURE_138_TEST',
      description: 'A comprehensive program to test accordion state persistence. Learn modern web development with Next.js, React, TypeScript, and PostgreSQL.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=600&fit=crop',
      selfPacedPrice: '299.00',
      instructorLedPrice: '999.00',
      type: 'self_paced',
      isPublished: true,
      isFeatured: true,
      whatsIncluded: [
        '50+ hours of video content',
        'Hands-on projects',
        'Source code access',
        'Certificate of completion',
      ],
    })
    .returning();

  console.log(`✅ Program created: ${program.title}`);
  console.log(`   ID: ${program.id}`);

  // 2. Create courses for the program
  console.log('\n2. Creating courses...');

  const courseData = [
    {
      title: 'Course 1: Introduction to React',
      description: 'Learn the fundamentals of React, including components, state, and props.',
      durationMinutes: 120,
      orderIndex: 0,
    },
    {
      title: 'Course 2: Advanced React Patterns',
      description: 'Deep dive into advanced React patterns like hooks, context, and performance optimization.',
      durationMinutes: 180,
      orderIndex: 1,
    },
    {
      title: 'Course 3: Next.js Fundamentals',
      description: 'Master Next.js for building full-stack React applications with server-side rendering.',
      durationMinutes: 150,
      orderIndex: 2,
    },
    {
      title: 'Course 4: Database Integration',
      description: 'Learn to integrate PostgreSQL with your Next.js application using Drizzle ORM.',
      durationMinutes: 140,
      orderIndex: 3,
    },
    {
      title: 'Course 5: Authentication & Security',
      description: 'Implement secure authentication and authorization in your applications.',
      durationMinutes: 130,
      orderIndex: 4,
    },
  ];

  const createdCourses = [];
  for (const course of courseData) {
    const [created] = await db
      .insert(courses)
      .values({
        programId: program.id,
        ...course,
      })
      .returning();
    createdCourses.push(created);
    console.log(`✅ Course created: ${created.title}`);
  }

  // 3. Create lessons for each course
  console.log('\n3. Creating lessons...');

  const lessonTemplates = [
    {
      title: 'Lesson 1: Getting Started',
      content: 'Introduction to the course and setup instructions.',
      durationMinutes: 15,
    },
    {
      title: 'Lesson 2: Core Concepts',
      content: 'Understanding the core concepts and fundamentals.',
      durationMinutes: 20,
    },
    {
      title: 'Lesson 3: Practical Examples',
      content: 'Hands-on practical examples and exercises.',
      durationMinutes: 25,
    },
  ];

  for (const course of createdCourses) {
    console.log(`\n   Creating lessons for ${course.title}...`);

    for (let i = 0; i < lessonTemplates.length; i++) {
      const lesson = lessonTemplates[i];
      const [created] = await db
        .insert(lessons)
        .values({
          courseId: course.id,
          title: lesson.title,
          content: lesson.content,
          durationMinutes: lesson.durationMinutes,
          orderIndex: i,
        })
        .returning();

      console.log(`   ✅ Lesson created: ${created.title}`);
    }
  }

  console.log('\n=== Test Data Created Successfully ===');
  console.log('\nSummary:');
  console.log(`- Program: ${program.title}`);
  console.log(`- Courses: ${createdCourses.length}`);
  console.log(`- Lessons per course: ${lessonTemplates.length}`);
  console.log(`\nProgram ID: ${program.id}`);
  console.log(`\nNavigate to: /programs/${program.id}`);
}

createTestData()
  .then(() => {
    console.log('\n✅ Test data creation completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test data creation failed:', error);
    process.exit(1);
  });
