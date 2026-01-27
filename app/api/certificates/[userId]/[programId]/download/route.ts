import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { certificates, enrollments, programs, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

/**
 * GET /api/certificates/[userId]/[programId]/download
 *
 * Generates and downloads a PDF certificate.
 *
 * For Feature #92, this creates a simple certificate using HTML template.
 * The PDF includes:
 * - Student name
 * - Program name
 * - Completion date (issuedAt)
 * - Certificate ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string; programId: string }> }
) {
  const { userId, programId } = await params;
  const currentUser = await getUser();

  // Authentication check
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Authorization check: Users can only download their own certificates (or admins can download any)
  if (currentUser.role !== 'admin' && currentUser.id !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Get certificate with details
    const [certificate] = await db
      .select({
        certificate: certificates,
        program: programs,
        enrollment: enrollments,
        user: users,
      })
      .from(certificates)
      .innerJoin(programs, eq(certificates.programId, programs.id))
      .innerJoin(enrollments, and(
        eq(enrollments.programId, programs.id),
        eq(enrollments.userId, userId)
      ))
      .innerJoin(users, eq(certificates.userId, users.id))
      .where(
        and(
          eq(certificates.userId, userId),
          eq(certificates.programId, programId)
        )
      )
      .limit(1);

    if (!certificate) {
      return NextResponse.json(
        { error: 'Certificate not found' },
        { status: 404 }
      );
    }

    const studentName = certificate.user.name || certificate.user.email;
    const programTitle = certificate.program.title;
    const completionDate = new Date(certificate.certificate.issuedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const certificateId = certificate.certificate.id.slice(0, 8).toUpperCase();

    // Generate a simple HTML certificate that can be printed/saved as PDF
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificate of Completion</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Georgia', serif;
      background: #f0f0f0;
      padding: 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
    }

    .certificate {
      width: 11in;
      height: 8.5in;
      background: linear-gradient(135deg, #001A33 0%, #003366 100%);
      border: 20px solid #F8FF00;
      padding: 60px;
      position: relative;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    }

    .certificate::before {
      content: '';
      position: absolute;
      top: 10px;
      left: 10px;
      right: 10px;
      bottom: 10px;
      border: 3px solid rgba(248, 255, 0, 0.3);
      pointer-events: none;
    }

    .header {
      text-align: center;
      margin-bottom: 40px;
    }

    .logo {
      font-size: 48px;
      font-weight: bold;
      color: #F8FF00;
      margin-bottom: 10px;
      letter-spacing: 2px;
    }

    .subtitle {
      font-size: 14px;
      color: #00E5FF;
      letter-spacing: 4px;
      text-transform: uppercase;
    }

    .title {
      text-align: center;
      margin: 60px 0;
    }

    .title h1 {
      font-size: 56px;
      color: #F8FF00;
      text-transform: uppercase;
      letter-spacing: 8px;
      margin-bottom: 20px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }

    .title p {
      font-size: 18px;
      color: #ffffff;
      font-style: italic;
    }

    .recipient {
      text-align: center;
      margin: 50px 0;
    }

    .recipient-label {
      font-size: 16px;
      color: #00E5FF;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-bottom: 15px;
    }

    .recipient-name {
      font-size: 64px;
      color: #ffffff;
      font-weight: bold;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
      margin-bottom: 10px;
    }

    .program {
      text-align: center;
      margin: 50px 0;
    }

    .program-label {
      font-size: 16px;
      color: #00E5FF;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-bottom: 15px;
    }

    .program-name {
      font-size: 36px;
      color: #F8FF00;
      font-weight: bold;
      max-width: 800px;
      margin: 0 auto;
      line-height: 1.3;
    }

    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 80px;
      padding-top: 40px;
      border-top: 2px solid rgba(248, 255, 0, 0.3);
    }

    .date {
      text-align: center;
    }

    .date-label {
      font-size: 12px;
      color: #00E5FF;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-bottom: 10px;
    }

    .date-value {
      font-size: 20px;
      color: #ffffff;
      font-weight: bold;
    }

    .badge {
      width: 120px;
      height: 120px;
      background: linear-gradient(135deg, #F8FF00 0%, #FFD700 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 64px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.3);
    }

    .id {
      position: absolute;
      bottom: 20px;
      right: 20px;
      font-size: 12px;
      color: rgba(255,255,255,0.3);
      letter-spacing: 2px;
    }

    @media print {
      body {
        background: white;
        padding: 0;
      }

      .certificate {
        box-shadow: none;
        border: 20px solid #F8FF00;
      }
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="header">
      <div class="logo">NEXGEEN</div>
      <div class="subtitle">Tech Recruitment & Training Platform</div>
    </div>

    <div class="title">
      <h1>Certificate</h1>
      <p>of Completion</p>
    </div>

    <div class="recipient">
      <div class="recipient-label">This is to certify that</div>
      <div class="recipient-name">${studentName}</div>
    </div>

    <div class="program">
      <div class="program-label">Has successfully completed</div>
      <div class="program-name">${programTitle}</div>
    </div>

    <div class="footer">
      <div class="date">
        <div class="date-label">Date Issued</div>
        <div class="date-value">${completionDate}</div>
      </div>
      <div class="badge">🏆</div>
    </div>

    <div class="id">ID: ${certificateId}</div>
  </div>

  <script>
    // Auto-print dialog when loaded (user can save as PDF from print dialog)
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 500);
    };
  </script>
</body>
</html>
    `;

    // Return HTML with content-type header
    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `inline; filename="certificate-${programId}.html"`,
      },
    });
  } catch (error) {
    console.error('Error generating certificate:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
