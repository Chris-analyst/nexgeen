import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

// Learning outcomes by course category
const learningOutcomesByCategory: Record<string, string[][]> = {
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
  ]
};

async function seedLearningOutcomes() {
  console.log('Seeding learning outcomes for courses...');

  try {
    // Get all courses
    const courses = await sql`
      SELECT id, category, title
      FROM courses
      ORDER BY title
    `;

    console.log(`Found ${courses.length} courses`);

    let updatedCount = 0;

    for (const course of courses as any[]) {
      const category = course.category as string;
      let outcomes: string[] | undefined;

      // Get outcomes based on category
      if (category === 'cad') {
        outcomes = learningOutcomesByCategory.cad;
      } else if (category === 'fea_analysis') {
        outcomes = learningOutcomesByCategory.fea_analysis;
      } else if (category === 'design') {
        outcomes = learningOutcomesByCategory.design;
      } else if (category === 'programming') {
        outcomes = learningOutcomesByCategory.programming;
      } else if (category === 'management') {
        outcomes = learningOutcomesByCategory.management;
      } else {
        // Default outcomes for 'other' category
        outcomes = [
          'Master core concepts and fundamentals',
          'Apply knowledge through hands-on projects',
          'Develop practical problem-solving skills',
          'Build a portfolio of work',
          'Prepare for advanced topics'
        ];
      }

      // Update course with learning outcomes
      await sql`
        UPDATE courses
        SET learning_outcomes = ${outcomes}::jsonb
        WHERE id = ${course.id}
      `;

      updatedCount++;
      console.log(`✅ Updated: ${course.title}`);
    }

    console.log(`\n✅ Successfully updated ${updatedCount} courses with learning outcomes!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedLearningOutcomes();
