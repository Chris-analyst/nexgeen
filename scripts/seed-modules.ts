import { db } from '../lib/db/drizzle';
import { modules, lessons, courses } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function seedModules() {
  console.log('Seeding modules data...');

  // Get all courses
  const allCourses = await db.select().from(courses);

  for (const course of allCourses) {
    console.log(`Processing course: ${course.title}`);

    // Get lessons for this course
    const courseLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, course.id))
      .orderBy(lessons.orderIndex);

    if (courseLessons.length === 0) {
      console.log(`  No lessons found for ${course.title}, skipping...`);
      continue;
    }

    // Create 2-3 modules per course
    const moduleCount = Math.min(Math.ceil(courseLessons.length / 3), 3);
    const lessonsPerModule = Math.ceil(courseLessons.length / moduleCount);

    for (let i = 0; i < moduleCount; i++) {
      const moduleNumber = i + 1;

      // Create module
      const [newModule] = await db.insert(modules).values({
        courseId: course.id,
        title: `Module ${moduleNumber}: ${getModuleTitle(course.category, moduleNumber)}`,
        description: `Learn ${getModuleDescription(course.category, moduleNumber)}`,
        orderIndex: i,
      }).returning();

      console.log(`  Created module: ${newModule.title}`);

      // Assign lessons to this module
      const startIdx = i * lessonsPerModule;
      const endIdx = Math.min(startIdx + lessonsPerModule, courseLessons.length);

      for (let j = startIdx; j < endIdx; j++) {
        const lesson = courseLessons[j];
        await db.update(lessons)
          .set({ moduleId: newModule.id })
          .where(eq(lessons.id, lesson.id));

        console.log(`    Assigned lesson "${lesson.title}" to module`);
      }
    }

    console.log(`✅ Completed ${course.title}\n`);
  }

  console.log('✅ All modules seeded successfully!');
  process.exit(0);
}

function getModuleTitle(category: string, moduleNumber: number): string {
  const titles: Record<string, string[]> = {
    cad: ['CAD Fundamentals', '3D Modeling Techniques', 'Advanced Assemblies'],
    fea_analysis: ['FEA Basics', 'Stress Analysis', 'Simulation Projects'],
    design: ['Design Principles', 'Color & Typography', 'Advanced Layouts'],
    programming: ['Programming Basics', 'Data Structures', 'Algorithms'],
    management: ['Project Management', 'Team Leadership', 'Agile Methods'],
    other: ['Introduction', 'Core Concepts', 'Advanced Topics'],
  };

  const categoryKey = category.replace(/_/g, '_') || 'other';
  return titles[categoryKey]?.[moduleNumber - 1] || `Part ${moduleNumber}`;
}

function getModuleDescription(category: string, moduleNumber: number): string {
  const descriptions: Record<string, string[]> = {
    cad: [
      'basic CAD concepts and interface navigation',
      'creating 3D models and complex shapes',
      'assembly design and constraints'
    ],
    fea_analysis: [
      'finite element analysis fundamentals',
      'static and dynamic stress analysis',
      'real-world simulation projects'
    ],
    design: [
      'fundamental design principles and theory',
      'color theory and typography basics',
      'complex layouts and visual hierarchy'
    ],
    programming: [
      'variables, functions, and control flow',
      'arrays, objects, and data structures',
      'algorithms and optimization techniques'
    ],
    management: [
      'project planning and scheduling',
      'team dynamics and leadership skills',
      'agile, scrum, and lean methodologies'
    ],
    other: [
      'core concepts and foundations',
      'key techniques and best practices',
      'advanced implementation strategies'
    ],
  };

  const categoryKey = category.replace(/_/g, '_') || 'other';
  return descriptions[categoryKey]?.[moduleNumber - 1] || `advanced topics for module ${moduleNumber}`;
}

seedModules().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
