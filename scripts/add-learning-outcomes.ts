import { db } from '../lib/db/drizzle';
import { courses } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function addLearningOutcomes() {
  console.log('Adding learning outcomes to courses...');

  // Sample learning outcomes by category
  const learningOutcomesByCategory: Record<string, string[]> = {
    cad: [
      'Master 2D drafting and 3D modeling fundamentals',
      'Create professional technical drawings with dimensions',
      'Apply constraints and parametric design principles',
      'Optimize designs for manufacturing and fabrication',
      'Build a portfolio of CAD projects'
    ],
    fea_analysis: [
      'Understand finite element analysis fundamentals',
      'Set up boundary conditions and loads correctly',
      'Interpret stress, strain, and deformation results',
      'Validate simulation results with analytical solutions',
      'Optimize designs based on FEA insights'
    ],
    design: [
      'Apply design thinking methodologies',
      'Create user-centered design solutions',
      'Develop prototypes and iterate rapidly',
      'Conduct usability testing and gather feedback',
      'Build a professional design portfolio'
    ],
    programming: [
      'Write clean, maintainable code following best practices',
      'Implement common algorithms and data structures',
      'Debug and troubleshoot complex issues',
      'Apply design patterns and SOLID principles',
      'Build production-ready applications'
    ],
    management: [
      'Lead cross-functional teams effectively',
      'Apply agile and scrum methodologies',
      'Manage project timelines and resources',
      'Communicate technical concepts to stakeholders',
      'Drive continuous improvement initiatives'
    ],
    other: [
      'Master core concepts and fundamentals',
      'Apply knowledge through hands-on projects',
      'Develop practical problem-solving skills',
      'Build a portfolio of work',
      'Prepare for advanced topics'
    ]
  };

  try {
    // Get all courses
    const allCourses = await db.select({
      id: courses.id,
      category: courses.category,
      title: courses.title
    }).from(courses);

    console.log(`Found ${allCourses.length} courses`);

    // Update each course with learning outcomes
    for (const course of allCourses) {
      const outcomes = learningOutcomesByCategory[course.category as keyof typeof learningOutcomesByCategory] ||
                      learningOutcomesByCategory.other;

      await db.update(courses)
        .set({ learningOutcomes: outcomes })
        .where(eq(courses.id, course.id));

      console.log(`✅ Updated: ${course.title}`);
    }

    console.log('\n✅ Successfully added learning outcomes to all courses!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to add learning outcomes:', error);
    process.exit(1);
  }
}

addLearningOutcomes();
