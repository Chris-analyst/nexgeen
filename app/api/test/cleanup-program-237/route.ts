import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { eq, or } from 'drizzle-orm';

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const programId = searchParams.get('id');

    if (!programId) {
      // Delete all test programs for this feature
      await db
        .delete(programs)
        .where(
          or(
            eq(programs.title, 'Feature 237 Test Program_' + programId),
            eq(programs.title, 'Feature 237 Test Program')
          )
        );

      return NextResponse.json({
        success: true,
        message: 'Deleted all Feature 237 test programs',
      });
    }

    // Delete specific program
    await db.delete(programs).where(eq(programs.id, programId));

    return NextResponse.json({
      success: true,
      message: `Deleted program ${programId}`,
    });
  } catch (error) {
    console.error('Failed to cleanup test program:', error);
    return NextResponse.json(
      { error: 'Failed to cleanup test program' },
      { status: 500 }
    );
  }
}
