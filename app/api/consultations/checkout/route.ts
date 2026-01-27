import { NextRequest, NextResponse } from 'next/server';
import { createConsultationCheckoutSession } from '@/lib/payments/stripe';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { topic, preferredDate, preferredTime, durationMinutes, notes } = body;

    // Validation
    if (!topic || !preferredDate || !preferredTime || !durationMinutes) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate duration
    const duration = parseInt(durationMinutes);
    if (isNaN(duration) || (duration !== 30 && duration !== 60)) {
      return NextResponse.json(
        { error: 'Duration must be 30 or 60 minutes' },
        { status: 400 }
      );
    }

    // Validate date is not in the past
    const [year, month, day] = preferredDate.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day);
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return NextResponse.json(
        { error: 'Date must be in the future' },
        { status: 400 }
      );
    }

    // Create Stripe checkout session
    const checkoutUrl = await createConsultationCheckoutSession({
      topic,
      preferredDate,
      preferredTime,
      durationMinutes,
      notes,
    });

    return NextResponse.json({ checkoutUrl }, { status: 200 });
  } catch (error: any) {
    console.error('Failed to create consultation checkout:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
