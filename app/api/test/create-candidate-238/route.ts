import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { hash } from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { userData, profileData } = await request.json();

    // Hash password
    const hashedPassword = await hash(userData.password, 10);

    // Create user
    const [user] = await db
      .insert(users)
      .values({
        name: userData.name || null,
        email: userData.email,
        passwordHash: hashedPassword,
        role: userData.role || 'public',
      })
      .returning();

    // Create candidate profile
    const [profile] = await db
      .insert(candidateProfiles)
      .values({
        userId: user.id,
        ...profileData,
      })
      .returning();

    return NextResponse.json({
      success: true,
      user,
      profile,
    });
  } catch (error) {
    console.error('Error creating test candidate for feature 238:', error);
    return NextResponse.json(
      { error: 'Failed to create test candidate' },
      { status: 500 }
    );
  }
}
