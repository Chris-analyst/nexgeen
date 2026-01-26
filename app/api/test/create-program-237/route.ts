import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';

export async function GET() {
  try {
    const [testProgram] = await db
      .insert(programs)
      .values({
        title: 'Feature 237 Test Program_' + Date.now(),
        description: 'This program tests deleted record handling in concurrent browser tabs',
        thumbnailUrl: 'https://example.com/thumb.jpg',
        selfPacedPrice: '99.99',
        instructorLedPrice: '199.99',
        type: 'self_paced',
        isFeatured: false,
        isPublished: true,
        whatsIncluded: [],
      })
      .returning();

    return NextResponse.json({
      success: true,
      program: {
        id: String(testProgram.id),
        title: String(testProgram.title),
        description: String(testProgram.description),
      },
      editUrl: `/admin/programs/${testProgram.id}/edit`,
      deleteUrl: `/api/programs/${testProgram.id}`,
    });
  } catch (error) {
    console.error('Failed to create test program:', error);
    return NextResponse.json(
      { error: 'Failed to create test program' },
      { status: 500 }
    );
  }
}
