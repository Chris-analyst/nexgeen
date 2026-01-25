import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';

export async function GET() {
  try {
    const allPrograms = await db.query.programs.findMany();
    return NextResponse.json(allPrograms);
  } catch (error) {
    console.error('Failed to fetch programs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch programs' },
      { status: 500 }
    );
  }
}
