import { db } from './lib/db/drizzle';
import { programs, courses, lessons, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkData() {
  try {
    // Get a program with courses and lessons
    const progs = await db.select().from(programs).limit(1);
    if (progs.length === 0) {
      console.log('NO_PROGRAMS');
      return;
    }

    const prog = progs[0];
    const crs = await db.select().from(courses).where(eq(courses.programId, prog.id)).limit(1);
    if (crs.length === 0) {
      console.log('NO_COURSES');
      return;
    }

    const crs1 = crs[0];
    const lssns = await db.select().from(lessons).where(eq(lessons.courseId, crs1.id)).limit(1);
    if (lssns.length === 0) {
      console.log('NO_LESSONS');
      return;
    }

    const lsn = lssns[0];

    // Check for admin user
    const usrs = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
    if (usrs.length === 0) {
      console.log('NO_ADMIN');
      return;
    }

    const usr = usrs[0];

    console.log('PROGRAM_ID:', prog.id);
    console.log('PROGRAM_TITLE:', prog.title);
    console.log('COURSE_ID:', crs1.id);
    console.log('COURSE_TITLE:', crs1.title);
    console.log('LESSON_ID:', lsn.id);
    console.log('LESSON_TITLE:', lsn.title);
    console.log('ADMIN_EMAIL:', usr.email);
  } catch (error) {
    console.error('Error:', error);
  }
}

checkData();
