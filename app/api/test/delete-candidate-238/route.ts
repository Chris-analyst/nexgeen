import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();

    // Delete candidate profile first (foreign key constraint)
    await db
      .delete(candidateProfiles)
      .where(eq(candidateProfiles.userId, id));

    // Delete user
    await db
      .delete(users)
      .where(eq(users.id, id));

    return NextResponse.json({
      success: true,
      deleted: id,
    });
  } catch (error) {
    console.error('Error deleting test candidate for feature 238:', error);
    return NextResponse.json(
      { error: 'Failed to delete test candidate' },
      { status: 500 }
    );
  }
}
