import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

(async () => {
  const students = await db.select().from(users).where(eq(users.role, 'student')).limit(5);
  console.log('Students found:', students.length);
  students.forEach(s => console.log(`- ${s.name || 'No name'} (${s.email}) - ID: ${s.id}`));
  process.exit(0);
})();
