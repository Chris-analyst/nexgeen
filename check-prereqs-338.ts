import { db } from './db/index';
import { courses } from './db/schema';

async function checkPrereqs() {
  const allCourses = await db.query.courses.findMany({
    with: {
      prerequisites: {
        with: {
          prerequisiteCourse: true
        }
      },
      program: true
    }
  });

  const coursesWithPrereqs = allCourses.filter(c => c.prerequisites && c.prerequisites.length > 0);

  if (coursesWithPrereqs.length > 0) {
    console.log(`Found ${coursesWithPrereqs.length} courses with prerequisites:\n`);
    coursesWithPrereqs.forEach((course, idx) => {
      console.log(`${idx + 1}. ${course.title}`);
      console.log(`   Program: ${course.program?.name}`);
      console.log(`   Program ID: ${course.programId}`);
      console.log(`   Prerequisites: ${course.prerequisites?.map(p => p.prerequisiteCourse?.title).join(', ')}`);
      console.log('');
    });
  } else {
    console.log('No courses with prerequisites found in the database.');
    console.log('Need to create test data with prerequisites.');

    // Get first course to use as prerequisite
    const firstCourse = await db.query.courses.findFirst();
    if (firstCourse) {
      console.log(`\nFound course: ${firstCourse.title} (ID: ${firstCourse.id})`);
    }
  }
}

checkPrereqs().catch(console.error);
