import { NextRequest, NextResponse } from 'next/server';
import {
  handleCORSPreflight,
  validateCORS,
  withCORS,
} from '@/lib/api/cors';

/**
 * CORS Test Endpoint
 *
 * This route is used to verify CORS configuration is working correctly.
 * It accepts GET and POST requests and returns CORS headers.
 *
 * Test Procedure:
 * 1. Send preflight OPTIONS request from trusted origin
 * 2. Verify CORS headers present
 * 3. Send actual request from trusted origin
 * 4. Verify request succeeds
 * 5. Send request from untrusted origin
 * 6. Verify request blocked
 */

export async function OPTIONS(request: NextRequest) {
  // Handle preflight request
  return handleCORSPreflight(request);
}

export async function GET(request: NextRequest) {
  // Validate CORS
  const corsError = validateCORS(request);
  if (corsError) {
    return corsError;
  }

  // Successful response with CORS headers
  const response = NextResponse.json({
    message: 'CORS test successful',
    method: 'GET',
    timestamp: new Date().toISOString(),
    origin: request.headers.get('origin'),
  });

  return withCORS(response, request);
}

export async function POST(request: NextRequest) {
  // Validate CORS
  const corsError = validateCORS(request);
  if (corsError) {
    return corsError;
  }

  try {
    const body = await request.json();

    // Successful response with CORS headers
    const response = NextResponse.json({
      message: 'CORS test successful',
      method: 'POST',
      data: body,
      timestamp: new Date().toISOString(),
      origin: request.headers.get('origin'),
    });

    return withCORS(response, request);
  } catch (error) {
    const response = NextResponse.json(
      {
        error: 'Invalid JSON',
        message: 'Request body must be valid JSON',
      },
      { status: 400 }
    );

    return withCORS(response, request);
  }
}
