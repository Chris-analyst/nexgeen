/**
 * Feature #320: Add modules to existing courses
 *
 * This script adds modules to courses and updates lessons to reference those modules.
 * Modules are organizational units within courses that group related lessons.
 */

import { db } from '../lib/db/drizzle';
import { modules, lessons, courses } from '../lib/db/schema';
import { asc, eq } from 'drizzle-orm';

async function addModulesToCourses() {
  console.log('Starting module creation...');

  try {
    // Get all courses
    const allCourses = await db.select({
      id: courses.id,
      title: courses.title,
    }).from(courses).orderBy(asc(courses.orderIndex));

    console.log(`Found ${allCourses.length} courses`);

    // For each course, create one module (or use existing)
    for (const course of allCourses) {
      // Check if module already exists for this course
      const existingModules = await db.select()
        .from(modules)
        .where(eq(modules.courseId, course.id));

      if (existingModules.length > 0) {
        console.log(`Course "${course.title}" already has ${existingModules.length} module(s), skipping...`);
        continue;
      }

      // Create a default module for the course
      const [newModule] = await db.insert(modules)
        .values({
          courseId: course.id,
          title: `Module 1: ${course.title}`,
          description: `Learn ${course.title.toLowerCase()}`,
          orderIndex: 0,
        })
        .returning();

      console.log(`Created module for course: "${course.title}"`);

      // Update all lessons in this course to reference the new module
      const updatedLessons = await db.update(lessons)
        .set({ moduleId: newModule.id })
        .where(eq(lessons.courseId, course.id))
        .returning();

      console.log(`  -> Updated ${updatedLessons.length} lessons to reference the module`);
    }

    console.log('\n✅ Module creation completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating modules:', error);
    process.exit(1);
  }
}

// Run the script
addModulesToCourses();
