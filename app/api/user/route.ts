import { getUser } from '@/lib/db/queries';
import { NextResponse } from 'next/server';

export async function GET() {
  const user = await getUser();

  // Feature #42: Require authentication for /api/user
  // Return 401 if user is not authenticated
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  return Response.json(user);
}
