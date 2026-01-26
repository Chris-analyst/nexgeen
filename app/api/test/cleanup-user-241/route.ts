import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, or } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Delete candidate profiles first (foreign key constraint)
    await db
      .delete(candidateProfiles)
      .where(eq(candidateProfiles.userId, request.nextUrl.searchParams.get('userId') as string));

    // Delete user
    await db
      .delete(users)
      .where(eq(users.id, request.nextUrl.searchParams.get('userId') as string));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to cleanup test user:', error);
    return NextResponse.json(
      { error: 'Failed to cleanup test user' },
      { status: 500 }
    );
  }
}
