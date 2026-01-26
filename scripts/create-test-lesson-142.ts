import { db } from './lib/db/drizzle';
import { programs, courses, lessons, users, enrollments } from './lib/db/schema';
import { randomUUID } from 'crypto';

async function createTestData() {
  console.log('Creating test data for Feature #142...\n');

  // Create a test program
  const programId = randomUUID();
  await db.insert(programs).values({
    id: programId,
    title: 'Full-Stack Web Development - FEATURE_142_TEST',
    description: 'Complete full-stack development course with React, Node.js, and PostgreSQL.',
    selfPacedPrice: '199.99',
    instructorLedPrice: '499.99',
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
    whatsIncluded: ['40+ hours of video', '10 projects', 'Certificate', 'Lifetime access'],
  });
  console.log('✅ Created program:', programId);

  // Create a course
  const courseId = randomUUID();
  await db.insert(courses).values({
    id: courseId,
    programId: programId,
    title: 'Introduction to React',
    description: 'Learn React fundamentals including components, hooks, and state management.',
    durationMinutes: 120,
    orderIndex: 1,
  });
  console.log('✅ Created course:', courseId);

  // Create a lesson
  const lessonId = randomUUID();
  await db.insert(lessons).values({
    id: lessonId,
    courseId: courseId,
    title: 'Your First React Component',
    content: `# Your First React Component

In this lesson, you'll learn how to create your first React component.

## What are Components?

Components are the building blocks of React applications. They are reusable pieces of UI that can accept inputs (props) and return React elements.

## Creating a Component

Here's a simple example:

\`\`\`jsx
function Welcome(props) {
  return <h1>Hello, {props.name}</h1>;
}
\`\`\`

## Using the Component

\`\`\`jsx
<Welcome name="Alice" />
<Welcome name="Bob" />
\`\`\`

This will render:
- Hello, Alice
- Hello, Bob

## Exercise

Try creating your own component that displays a user profile with a name, avatar, and bio.`,
    videoUrl: 'https://www.youtube.com/watch?v=example',
    durationMinutes: 15,
    orderIndex: 1,
  });
  console.log('✅ Created lesson:', lessonId);

  // Create a test user (if not exists)
  const testUserId = randomUUID();
  const { bcrypt } = await import('bcryptjs');
  const passwordHash = await bcrypt.hash('password123', 10);

  try {
    await db.insert(users).values({
      id: testUserId,
      name: 'Test Student',
      email: 'test-student-142@example.com',
      passwordHash: passwordHash,
      role: 'student',
      emailVerified: true,
    });
    console.log('✅ Created test user:', testUserId);
  } catch (error) {
    console.log('ℹ️ Test user might already exist');
  }

  console.log('\n=== TEST DATA CREATED ===\n');
  console.log('Program ID:', programId);
  console.log('Course ID:', courseId);
  console.log('Lesson ID:', lessonId);
  console.log('Test User Email: test-student-142@example.com');
  console.log('Test User Password: password123');
  console.log('\nDirect lesson URL:', `http://localhost:3000/lessons/${lessonId}`);
  console.log('Program URL:', `http://localhost:3000/programs/${programId}`);
}

createTestData().catch(console.error);
