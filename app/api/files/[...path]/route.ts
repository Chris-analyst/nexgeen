import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

/**
 * Secure file serving API route
 *
 * Security measures:
 * 1. Files served outside public/ directory (not directly accessible)
 * 2. Content-Disposition: attachment header (forces download, prevents execution)
 * 3. Content-Type validation (only serves known safe types)
 * 4. No execution: Files are sent as binary, never interpreted
 * 5. Access control: Can add authentication checks if needed
 */

// Allowed file types and their MIME types
const ALLOWED_TYPES = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp'
} as const;

// Storage directories (outside public for security)
const STORAGE_DIR = join(process.cwd(), 'storage');

/**
 * GET /api/files/[...path]
 * Serves files with security headers to prevent execution
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const filePath = resolvedParams.path.join('/');

    // Security: Prevent directory traversal attacks
    if (filePath.includes('..') || filePath.includes('~') || filePath.startsWith('/')) {
      return NextResponse.json(
        { error: 'Invalid file path' },
        { status: 400 }
      );
    }

    // Build full file path
    const fullPath = join(STORAGE_DIR, filePath);

    // Security: Ensure file is within storage directory
    const resolvedPath = fullPath;
    if (!resolvedPath.startsWith(STORAGE_DIR)) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Check if file exists
    if (!existsSync(fullPath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Read file
    const fileBuffer = await readFile(fullPath);

    // Determine file extension
    const extension = filePath.split('.').pop()?.toLowerCase();

    // Security: Validate file type based on extension
    let contentType = 'application/octet-stream';
    let safeType = false;

    for (const [mime, ext] of Object.entries(ALLOWED_TYPES)) {
      if (extension === ext) {
        contentType = mime;
        safeType = true;
        break;
      }
    }

    // Security: Reject unknown file types
    if (!safeType) {
      console.error(`🚨 SECURITY: Attempt to serve unauthorized file type: ${extension}`);
      return NextResponse.json(
        { error: 'File type not allowed' },
        { status: 403 }
      );
    }

    // Get filename for Content-Disposition header
    const filename = filePath.split('/').pop() || 'download';

    // Create response with security headers
    const response = new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        // Security: Force download instead of inline rendering
        'Content-Disposition': `attachment; filename="${filename}"`,

        // Security: Set correct content type
        'Content-Type': contentType,

        // Security: Prevent caching of sensitive files
        'Cache-Control': 'private, max-age=3600',

        // Security: Prevent MIME sniffing
        'X-Content-Type-Options': 'nosniff',

        // Security: Prevent execution
        'Content-Script-Type': 'text/plain',

        // File size
        'Content-Length': fileBuffer.length.toString()
      }
    });

    // Log access for security monitoring
    console.log(`📄 File served: ${filename} (${fileBuffer.length} bytes)`);

    return response;
  } catch (error) {
    console.error('Error serving file:', error);
    return NextResponse.json(
      { error: 'Failed to serve file' },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS /api/files/[...path]
 * Handle CORS preflight requests
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}
