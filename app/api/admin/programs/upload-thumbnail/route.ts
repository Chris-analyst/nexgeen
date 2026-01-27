import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { verifyToken } from '@/lib/auth/session';
import { rateLimiters } from '@/lib/api/rate-limiter';

const THUMBNAIL_DIR = join(process.cwd(), 'storage', 'thumbnails');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

// Magic numbers for image type validation
const MAGIC_NUMBERS = {
  jpeg: [0xFF, 0xD8, 0xFF],
  png: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
  gif: [0x47, 0x49, 0x46, 0x38],
  webp: [0x52, 0x49, 0x46, 0x46],
} as const;

/**
 * Validates file type using magic numbers (prevents extension spoofing)
 */
function validateImageMagicNumber(buffer: Buffer, expectedType: keyof typeof MAGIC_NUMBERS): boolean {
  const expectedMagic = MAGIC_NUMBERS[expectedType];

  if (buffer.length < expectedMagic.length) {
    return false;
  }

  for (let i = 0; i < expectedMagic.length; i++) {
    if (buffer[i] !== expectedMagic[i]) {
      return false;
    }
  }

  return true;
}

/**
 * POST /api/admin/programs/upload-thumbnail
 * Uploads a program thumbnail image
 */
export async function POST(request: NextRequest) {
  return rateLimiters.admin(request, async () => {
    try {
      // Verify authentication - must be admin
      const sessionCookie = request.cookies.get('session');
      if (!sessionCookie) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        );
      }

      const payload = await verifyToken(sessionCookie.value);
      if (!payload || !payload.user || payload.user.role !== 'admin') {
        return NextResponse.json(
          { error: 'Forbidden - Admin access required' },
          { status: 403 }
        );
      }

      // Parse form data
      const formData = await request.formData();
      const file = formData.get('thumbnail') as File;

      if (!file) {
        return NextResponse.json(
          { error: 'No file uploaded' },
          { status: 400 }
        );
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: 'File size must be less than 5MB' },
          { status: 400 }
        );
      }

      // Validate file type
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: 'Only JPEG, PNG, GIF, and WebP images are allowed' },
          { status: 400 }
        );
      }

      // Convert file to buffer
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Determine expected magic number from MIME type
      let expectedType: keyof typeof MAGIC_NUMBERS | null = null;
      if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
        expectedType = 'jpeg';
      } else if (file.type === 'image/png') {
        expectedType = 'png';
      } else if (file.type === 'image/gif') {
        expectedType = 'gif';
      } else if (file.type === 'image/webp') {
        expectedType = 'webp';
      }

      // SECURITY: Validate magic number (prevents extension spoofing)
      if (expectedType && !validateImageMagicNumber(buffer, expectedType)) {
        console.error(`🚨 SECURITY: Image file type spoofing detected: ${file.name}`);
        console.error(`   Claimed type: ${file.type}`);
        console.error(`   Actual magic number: ${buffer.slice(0, 8).toString('hex')}`);

        return NextResponse.json(
          { error: 'Invalid image format. File content does not match the claimed format.' },
          { status: 400 }
        );
      }

      console.log(`✅ Magic number validation passed for ${file.name}`);

      // Ensure thumbnails directory exists
      if (!existsSync(THUMBNAIL_DIR)) {
        await mkdir(THUMBNAIL_DIR, { recursive: true });
      }

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const extension = file.name.split('.').pop() || 'jpg';
      const filename = `thumbnail-${timestamp}-${randomString}.${extension}`;
      const filepath = join(THUMBNAIL_DIR, filename);

      // Write buffer to disk
      await writeFile(filepath, buffer);

      // Return secure API URL (not direct public path)
      const url = `/api/files/thumbnails/${filename}`;

      console.log(`✅ Thumbnail uploaded successfully: ${filename}`);

      return NextResponse.json({
        success: true,
        url,
        filename
      }, { status: 201 });

    } catch (error) {
      console.error('Failed to upload thumbnail:', error);
      return NextResponse.json(
        { error: 'Failed to upload thumbnail. Please try again.' },
        { status: 500 }
      );
    }
  });
}
