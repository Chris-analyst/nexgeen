import { db } from './lib/db/drizzle';
import { courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testDuplicateAPI() {
  // Get a course to duplicate
  const [course] = await db
    .select()
    .from(courses)
    .limit(1);

  if (!course) {
    console.log('No courses found');
    return;
  }

  console.log('Original course:', {
    id: course.id,
    title: course.title,
    orderIndex: course.orderIndex,
  });

  // Get lessons
  const courseLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.courseId, course.id));

  console.log(`Found ${courseLessons.length} lessons`);

  // Get max order
  const [maxOrder] = await db
    .select({ maxOrder: courses.orderIndex })
    .from(courses)
    .where(eq(courses.programId, course.programId))
    .orderBy({ desc: courses.orderIndex })
    .limit(1);

  console.log('Max order:', maxOrder);
}

testDuplicateAPI().catch(console.error);
