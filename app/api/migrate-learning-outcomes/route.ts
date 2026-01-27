import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { sql } from 'drizzle-orm';

export async function POST() {
  try {
    // Check if column exists using raw SQL
    const result = await db.execute<{ column_name: string }>(sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'courses'
      AND column_name = 'learning_outcomes';
    `);

    if (result.length === 0) {
      // Add the column
      await db.execute(sql`
        ALTER TABLE courses
        ADD COLUMN learning_outcomes jsonb;
      `);
      console.log('✅ Added learning_outcomes column');
    } else {
      console.log('✅ learning_outcomes column already exists');
    }

    // Learning outcomes by course category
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
      ]
    };

    // Get all courses
    const courses = await db.execute<{ id: string; category: string; title: string }>(sql`
      SELECT id, category, title
      FROM courses
      ORDER BY title
    `);

    let updatedCount = 0;

    for (const course of courses) {
      const category = course.category;
      let outcomes: string[];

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
      await db.execute(sql`
        UPDATE courses
        SET learning_outcomes = ${outcomes}::jsonb
        WHERE id = ${course.id}
      `);

      updatedCount++;
      console.log(`✅ Updated: ${course.title}`);
    }

    return NextResponse.json({
      success: true,
      message: `Successfully updated ${updatedCount} courses with learning outcomes`
    });
  } catch (error) {
    console.error('Migration failed:', error);
    return NextResponse.json(
      { success: false, error: 'Migration failed' },
      { status: 500 }
    );
  }
}
