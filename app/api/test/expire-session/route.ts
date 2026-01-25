import { NextResponse } from 'next/server';
import { createExpiredJWT } from '@/lib/test/expired-jwt';

/**
 * Test endpoint to simulate an expired session
 * This is only for testing Feature #43 - Session timeout on inactivity
 *
 * Usage: Visit /api/test/expire-session in the browser
 * It will set an expired session cookie and redirect to the dashboard
 * The middleware should detect the expired token and redirect to login with session_expired message
 */
export async function GET() {
  // Create a JWT that actually expired (using the proper exp claim)
  const expiredToken = await createExpiredJWT('test-user-id');
  const expiredDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // Return HTML with JavaScript to set the cookie client-side
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Setting Expired Session</title>
      <style>
        body {
          font-family: system-ui, -apple-system, sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          margin: 0;
          background: #f9fafb;
        }
        .container {
          text-align: center;
          padding: 2rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          max-width: 500px;
        }
        h1 { color: #001A33; margin-bottom: 1rem; }
        p { color: #666; line-height: 1.6; }
        .token {
          background: #f3f4f6;
          padding: 1rem;
          border-radius: 4px;
          font-family: monospace;
          font-size: 12px;
          word-break: break-all;
          margin: 1rem 0;
          text-align: left;
        }
        button {
          background: #001A33;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          cursor: pointer;
          font-size: 1rem;
          margin-top: 1rem;
        }
        button:hover { background: #003366; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Test Session Timeout</h1>
        <p>Setting an expired session cookie and redirecting to dashboard...</p>
        <div class="token">${expiredToken}</div>
        <p id="status">Setting cookie...</p>
        <button onclick="goToDashboard()">Go to Dashboard Now</button>
      </div>
      <script>
        // Set the expired cookie (without httponly so JS can set it)
        // Note: We set a future cookie expiration so browser sends it, but JWT itself is expired
        const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        document.cookie = 'session=${expiredToken}; path=/; samesite=lax; expires=' + futureDate.toUTCString();
        document.getElementById('status').innerHTML = '<strong style="color: green;">✓ Cookie set with expired JWT token!</strong><br>Click the button below to test the redirect.';
        document.getElementById('status').innerHTML += '<br><br><small>JWT expires: ${expiredDate.toISOString()}</small>';
        document.getElementById('status').innerHTML += '<br><small>Cookie expires: ' + futureDate.toISOString() + '</small>';

        function goToDashboard() {
          window.location.href = '/dashboard';
        }

        // Auto-redirect after 3 seconds
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 3000);
      </script>
    </body>
    </html>
  `;

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
}
