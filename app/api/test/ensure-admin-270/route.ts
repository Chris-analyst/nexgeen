import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';
import { eq } from 'drizzle-orm';

// Test endpoint to ensure admin user exists for Feature #270 regression test
export async function POST(request: NextRequest) {
  try {
    const email = 'admin@nexgeen.com';
    const password = 'Admin@123';
    const role = 'admin';

    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      // Update password if user exists
      const hashedPassword = await hashPassword(password);
      await db.update(users)
        .set({ passwordHash: hashedPassword, role })
        .where(eq(users.email, email));
      return NextResponse.json({ userId: existing[0].id, action: 'updated' });
    }

    // Create admin user
    const hashedPassword = await hashPassword(password);
    const [newUser] = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      role,
      name: 'Admin User'
    }).returning();

    return NextResponse.json({ userId: newUser.id, action: 'created' });
  } catch (error) {
    console.error('Error ensuring admin user:', error);
    return NextResponse.json({ error: 'Failed to ensure admin user' }, { status: 500 });
  }
}
