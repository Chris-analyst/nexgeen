import { NextRequest, NextResponse } from 'next/server';

/**
 * Network Error Simulator API
 *
 * Feature #96: Network error handling on API calls
 * Feature #106: API timeout handling
 *
 * This endpoint simulates various network error conditions for testing.
 *
 * Query Parameters:
 * - type: error type to simulate
 *   - "timeout": Simulate a timeout (waits 30 seconds)
 *   - "timeout-short": Simulate a timeout (waits 15 seconds) - for faster testing
 *   - "500": Return a 500 server error
 *   - "503": Return a 503 service unavailable error
 *   - "random": Randomly succeed or fail (50% chance)
 *   - "success": Return successful response (default)
 * - delay: Artificial delay in milliseconds (default: 1000)
 */
export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get('type') || 'success';
  const delayParam = searchParams.get('delay');
  const delay = delayParam ? parseInt(delayParam, 10) : 1000;

  // Add artificial delay to simulate network latency
  await new Promise(resolve => setTimeout(resolve, delay));

  switch (type) {
    case 'timeout':
      // Simulate timeout by waiting 30 seconds
      // Most clients timeout before this
      await new Promise(resolve => setTimeout(resolve, 30000));
      return NextResponse.json(
        { message: 'This should timeout', note: 'Waited 30 seconds' },
        { status: 200 }
      );

    case 'timeout-short':
      // Simulate timeout by waiting 15 seconds
      // For faster testing (client timeout typically 10 seconds)
      await new Promise(resolve => setTimeout(resolve, 15000));
      return NextResponse.json(
        { message: 'This should timeout', note: 'Waited 15 seconds' },
        { status: 200 }
      );

    case '500':
      return NextResponse.json(
        {
          error: 'Internal Server Error',
          message: 'Simulated server error for testing',
        },
        { status: 500 }
      );

    case '503':
      return NextResponse.json(
        {
          error: 'Service Unavailable',
          message: 'Simulated service unavailable for testing',
        },
        { status: 503 }
      );

    case 'random':
      // 50% chance of success, 50% chance of error
      if (Math.random() > 0.5) {
        return NextResponse.json({
          message: 'Success (random)',
          timestamp: new Date().toISOString(),
        });
      } else {
        return NextResponse.json(
          {
            error: 'Service Unavailable',
            message: 'Random failure for testing',
          },
          { status: 503 }
        );
      }

    case 'success':
    default:
      return NextResponse.json({
        message: 'Network error simulator is working',
        timestamp: new Date().toISOString(),
        type: 'success',
      });
  }
}
