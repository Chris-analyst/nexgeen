import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';

export async function GET(request: NextRequest) {
  try {
    const [user] = await db
      .insert(users)
      .values({
        email: `feature_241_test_${Date.now()}@example.com`,
        passwordHash: 'test_hash',
        name: 'Feature 241 Test User',
      })
      .returning();

    return NextResponse.json({ userId: user.id, email: user.email });
  } catch (error) {
    console.error('Failed to create test user:', error);
    return NextResponse.json(
      { error: 'Failed to create test user' },
      { status: 500 }
    );
  }
}
