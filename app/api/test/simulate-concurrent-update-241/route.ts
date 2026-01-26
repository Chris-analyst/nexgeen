import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { candidateProfiles } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * This endpoint simulates a concurrent profile update scenario.
 * It performs two rapid updates to the same profile to demonstrate
 * the last-write-wins behavior.
 */
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    // Create initial profile
    const [initialProfile] = await db
      .insert(candidateProfiles)
      .values({
        userId,
        phone: '+1-555-0100',
        location: 'San Francisco, CA',
        employmentType: 'full_time',
        availabilityStatus: 'available',
        skills: ['javascript', 'react'],
        experience: [],
        education: [],
      })
      .returning();

    console.log('[Feature 241] Initial profile created:', {
      phone: initialProfile.phone,
      location: initialProfile.location,
      skills: initialProfile.skills,
    });

    // Simulate Tab A updating name/location
    // Simulate Tab B updating phone/skills (simulated as separate fields)
    // We'll do this in rapid succession

    // Update 1: Tab A changes location and phone
    const [update1] = await db
      .update(candidateProfiles)
      .set({
        phone: '+1-555-0200', // Changed by Tab A
        location: 'Austin, TX', // Changed by Tab A
        updatedAt: new Date(),
      })
      .where(eq(candidateProfiles.userId, userId))
      .returning();

    console.log('[Feature 241] After Tab A update:', {
      phone: update1.phone,
      location: update1.location,
      updatedAt: update1.updatedAt,
    });

    // Simulate a tiny delay (as if two users clicked save at almost the same time)
    await new Promise(resolve => setTimeout(resolve, 50));

    // Update 2: Tab B changes location (simulating a race condition)
    // Tab A's location change should be overwritten by Tab B's
    const [update2] = await db
      .update(candidateProfiles)
      .set({
        location: 'Seattle, WA', // Changed by Tab B (overwrites Tab A's change!)
        skills: ['python', 'django'], // Changed by Tab B
        updatedAt: new Date(),
      })
      .where(eq(candidateProfiles.userId, userId))
      .returning();

    console.log('[Feature 241] After Tab B update (LAST WRITE WINS):', {
      phone: update2.phone, // Should be Tab A's value
      location: update2.location, // Should be Tab B's value (overwrites Tab A)
      skills: update2.skills, // Should be Tab B's value
      updatedAt: update2.updatedAt,
    });

    // Return final state and analysis
    const finalProfile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, userId)
    });

    return NextResponse.json({
      initial: {
        phone: initialProfile.phone,
        location: initialProfile.location,
        skills: initialProfile.skills,
      },
      afterUpdate1: {
        phone: update1.phone,
        location: update1.location,
        updatedAt: update1.updatedAt,
      },
      afterUpdate2: {
        phone: update2.phone,
        location: update2.location,
        skills: update2.skills,
        updatedAt: update2.updatedAt,
      },
      final: finalProfile,
      analysis: {
        behavior: 'LAST_WRITE_WINS',
        description: 'The second update (Tab B) overwrote the location field that Tab A had just changed.',
        conflictHandling: 'No conflict detection - the database accepts all updates and the last one wins.',
        dataLoss: true,
        dataLossDetails: 'Tab A\'s location change (Austin, TX) was lost because Tab B overwrote it with (Seattle, WA).',
      },
    });
  } catch (error) {
    console.error('Failed to simulate concurrent update:', error);
    return NextResponse.json(
      { error: 'Failed to simulate concurrent update' },
      { status: 500 }
    );
  }
}
