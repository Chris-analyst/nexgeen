import { drizzle } from 'drizzle-orm/node-postgres';
import postgres from 'postgres';
import { courses } from './db/schema';
import { eq } from 'drizzle-orm';

const client = postgres(process.env.DATABASE_URL || '');
const db = drizzle(client, { schema: { courses } });

async function addRatingToCourse() {
  // Get first course
  const courseList = await db.select().from(courses).limit(1);

  if (courseList.length === 0) {
    console.log('No courses found');
    await client.end();
    return;
  }

  const course = courseList[0];
  console.log(`Found course: ${course.title} (ID: ${course.id})`);

  // Update with rating
  await db.update(courses)
    .set({
      rating: 4.5,
      reviewCount: 120,
    })
    .where(eq(courses.id, course.id));

  console.log(`Updated course with rating: 4.5/5, 120 reviews`);

  // Verify the update
  const updated = await db.select().from(courses).where(eq(courses.id, course.id));
  console.log(`Verified: ${updated[0].title} has rating ${updated[0].rating}/5 with ${updated[0].reviewCount} reviews`);

  await client.end();
}

addRatingToCourse().catch(console.error);
