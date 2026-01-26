import { db } from '../lib/db/drizzle';
import { programs, courses } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function updateCourseDiscount() {
  console.log('Updating discount for Course 160-A...');

  try {
    // First get the program ID for Course 160-A
    const [course] = await db
      .select({
        programId: courses.programId,
        title: courses.title,
      })
      .from(courses)
      .where(eq(courses.title, 'Course 160-A'))
      .limit(1);

    if (!course) {
      console.log('Course 160-A not found');
      process.exit(1);
    }

    console.log(`Found program ID: ${course.programId}`);

    // Update the program with 50% discount
    await db
      .update(programs)
      .set({
        discountPercentage: 50,
        discountValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      })
      .where(eq(programs.id, course.programId));

    console.log('✓ Added 50% discount to Course 160-A program');

    // Verify the update
    const [program] = await db
      .select({
        title: programs.title,
        discountPercentage: programs.discountPercentage,
        discountValidUntil: programs.discountValidUntil,
      })
      .from(programs)
      .where(eq(programs.id, course.programId))
      .limit(1);

    console.log('\nVerification:');
    console.log(`Program: ${program.title}`);
    console.log(`Discount: ${program.discountPercentage}%`);
    console.log(`Valid Until: ${program.discountValidUntil}`);
  } catch (error) {
    console.error('Failed:', error);
    process.exit(1);
  }
}

updateCourseDiscount();
