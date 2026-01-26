import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { savedCandidates } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

// Helper function to verify JWT and get user ID
async function getCurrentUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return null;
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    const { payload } = await jwtVerify(token, secret);

    return payload.userId as string;
  } catch (error) {
    console.error('Error verifying token:', error);
    return null;
  }
}

// GET /api/saved-candidates - Check if a candidate is saved
export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');

    if (!candidateId) {
      return NextResponse.json(
        { error: 'Candidate ID is required' },
        { status: 400 }
      );
    }

    // Check if candidate is saved
    const saved = await db
      .select()
      .from(savedCandidates)
      .where(
        and(
          eq(savedCandidates.employerId, userId),
          eq(savedCandidates.candidateId, candidateId)
        )
      )
      .limit(1);

    return NextResponse.json({
      isSaved: saved.length > 0,
    });
  } catch (error) {
    console.error('Error checking saved candidate:', error);
    return NextResponse.json(
      { error: 'Failed to check saved status' },
      { status: 500 }
    );
  }
}

// POST /api/saved-candidates - Save a candidate to favorites
export async function POST(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { candidateId } = body;

    if (!candidateId) {
      return NextResponse.json(
        { error: 'Candidate ID is required' },
        { status: 400 }
      );
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(candidateId)) {
      return NextResponse.json(
        { error: 'Invalid candidate ID format' },
        { status: 400 }
      );
    }

    // Check if already saved (unique constraint will handle this, but we give better feedback)
    const existing = await db
      .select()
      .from(savedCandidates)
      .where(
        and(
          eq(savedCandidates.employerId, userId),
          eq(savedCandidates.candidateId, candidateId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Candidate already saved to favorites' },
        { status: 409 }
      );
    }

    // Save candidate
    await db.insert(savedCandidates).values({
      employerId: userId,
      candidateId,
    });

    return NextResponse.json({
      success: true,
      message: 'Candidate saved to favorites',
    });
  } catch (error) {
    console.error('Error saving candidate:', error);
    return NextResponse.json(
      { error: 'Failed to save candidate' },
      { status: 500 }
    );
  }
}

// DELETE /api/saved-candidates - Remove a candidate from favorites
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');

    if (!candidateId) {
      return NextResponse.json(
        { error: 'Candidate ID is required' },
        { status: 400 }
      );
    }

    // Delete saved candidate
    const deleted = await db
      .delete(savedCandidates)
      .where(
        and(
          eq(savedCandidates.employerId, userId),
          eq(savedCandidates.candidateId, candidateId)
        )
      );

    return NextResponse.json({
      success: true,
      message: 'Candidate removed from favorites',
    });
  } catch (error) {
    console.error('Error removing saved candidate:', error);
    return NextResponse.json(
      { error: 'Failed to remove candidate' },
      { status: 500 }
    );
  }
}
