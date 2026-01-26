import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { email, password, role } = await request.json();

    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ userId: existing[0].id });
    }

    // Create user
    const hashedPassword = await hashPassword(password);
    const [newUser] = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      role: role || 'student'
    }).returning();

    return NextResponse.json({ userId: newUser.id });
  } catch (error) {
    console.error('Error creating test user:', error);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
