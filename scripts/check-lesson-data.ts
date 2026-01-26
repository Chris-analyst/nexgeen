import { db } from './lib/db/drizzle';
import { lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkLesson() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, 'a45101a6-b6d6-40cd-80b9-9383fabdaae8')).limit(1);
  console.log('Lesson:', JSON.stringify(lesson, null, 2));
  console.log('Resources type:', typeof lesson?.resources);
  console.log('Resources value:', lesson?.resources);
}

checkLesson().catch(console.error);
