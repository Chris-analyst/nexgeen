import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { employerInquiries } from '@/lib/db/schema';
import { withRateLimit } from '@/lib/api/rate-limiter';

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    try {
      const body = await request.json();

      // Validate required fields
      const { companyName, contactName, email, phone, requirements } = body;

      if (!companyName || !contactName || !email || !requirements) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        );
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return NextResponse.json(
          { error: 'Invalid email format' },
          { status: 400 }
        );
      }

      // Validate requirements length
      if (requirements.trim().length < 10) {
        return NextResponse.json(
          { error: 'Hiring requirements must be at least 10 characters' },
          { status: 400 }
        );
      }

      // Insert employer inquiry into database
      const [inquiry] = await db
        .insert(employerInquiries)
        .values({
          companyName: companyName.trim(),
          contactPerson: contactName.trim(),
          email: email.trim(),
          phone: phone?.trim() || null,
          requirements: requirements.trim(),
          status: 'new',
          createdAt: new Date(),
        })
        .returning();

      return NextResponse.json(
        {
          success: true,
          message: 'Inquiry submitted successfully',
          inquiryId: inquiry.id,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error('Error submitting employer inquiry:', error);
      return NextResponse.json(
        { error: 'Failed to submit inquiry. Please try again.' },
        { status: 500 }
      );
    }
  });
}
