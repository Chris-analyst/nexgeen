import { NextRequest, NextResponse } from 'next/server';
import { db, contactMessages } from '@/lib/db';

/**
 * POST /api/contact
 * Submit a general contact form message
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, message } = body;

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required' },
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

    // Validate message length
    if (message.length < 10) {
      return NextResponse.json(
        { error: 'Message must be at least 10 characters long' },
        { status: 400 }
      );
    }

    // Insert contact message into database
    const [newMessage] = await db
      .insert(contactMessages)
      .values({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        message: message.trim(),
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        message: 'Contact message submitted successfully',
        data: {
          id: newMessage.id,
          name: newMessage.name,
          email: newMessage.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error submitting contact form:', error);
    return NextResponse.json(
      { error: 'Failed to submit contact message. Please try again.' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/contact
 * Get all contact messages (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    // TODO: Add admin authentication check
    const messages = await db.select().from(contactMessages).orderBy(contactMessages.createdAt);

    return NextResponse.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contact messages' },
      { status: 500 }
    );
  }
}
