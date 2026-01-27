import { db } from './lib/db/drizzle';
import { users, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

(async () => {
  const [user] = await db.select().from(users).where(eq(users.email, 'feature86_test@example.com')).limit(1);
  const allLessons = await db.select().from(lessons);

  console.log('User ID:', user?.id);
  console.log('Lesson IDs:');
  allLessons.forEach((l, i) => console.log(`  ${i + 1}. ${l.id} - ${l.title}`));
})();
