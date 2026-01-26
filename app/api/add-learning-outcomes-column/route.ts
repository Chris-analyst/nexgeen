import { NextResponse } from 'next/server';
import { client } from '@/lib/db/drizzle';

export async function POST() {
  try {
    // Add the column using raw SQL
    await client`
      ALTER TABLE courses
      ADD COLUMN IF NOT EXISTS learning_outcomes jsonb;
    `;

    console.log('✅ Added learning_outcomes column');

    // Add index
    await client`
      CREATE INDEX IF NOT EXISTS courses_learning_outcomes_idx
      ON courses USING gin(learning_outcomes);
    `;

    console.log('✅ Created GIN index on learning_outcomes');

    return NextResponse.json({
      success: true,
      message: 'Column and index added successfully'
    });
  } catch (error) {
    console.error('Error adding column:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
