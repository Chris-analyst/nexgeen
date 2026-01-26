import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { scanFileForViruses } from './virus-scan';

const AVATAR_DIR = join(process.cwd(), 'storage', 'avatars');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

// Magic numbers for image type validation
// https://en.wikipedia.org/wiki/List_of_file_signatures
const MAGIC_NUMBERS = {
  // JPEG: FF D8 FF
  jpeg: [0xFF, 0xD8, 0xFF],
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  png: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
  // GIF: GIF8 (47 49 46 38)
  gif: [0x47, 0x49, 0x46, 0x38],
  // WebP: RIFF....WEBP
  webp: [0x52, 0x49, 0x46, 0x46],
} as const;

/**
 * Validates file type using magic numbers (prevents extension spoofing)
 * @param buffer The file buffer to validate
 * @param expectedType The expected file type ('jpeg', 'png', etc.)
 * @returns true if file matches expected type, false otherwise
 */
function validateImageMagicNumber(buffer: Buffer, expectedType: keyof typeof MAGIC_NUMBERS): boolean {
  const expectedMagic = MAGIC_NUMBERS[expectedType];

  // Check if buffer is large enough to contain magic number
  if (buffer.length < expectedMagic.length) {
    return false;
  }

  // Compare first bytes with expected magic number
  for (let i = 0; i < expectedMagic.length; i++) {
    if (buffer[i] !== expectedMagic[i]) {
      return false;
    }
  }

  return true;
}

export interface UploadAvatarResult {
  success: boolean;
  url?: string;
  error?: string;
  scanResult?: {
    scanned: boolean;
    engine: string;
    threatFound: string | null;
  };
}

/**
 * Validates and uploads an avatar image with optional virus scanning
 * @param file The file to upload
 * @returns Upload result with URL or error
 */
export async function uploadAvatar(file: File): Promise<UploadAvatarResult> {
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      success: false,
      error: 'File size must be less than 5MB'
    };
  }

  // Validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      success: false,
      error: 'Only JPEG, PNG, GIF, and WebP images are allowed'
    };
  }

  try {
    // Convert file to buffer for scanning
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

      return {
        success: false,
        error: 'Invalid image format. File content does not match the claimed format.'
      };
    }

    console.log(`✅ Magic number validation passed for ${file.name}`);

    // Perform virus scan (optional - will pass if scanner not available)
    const scanResult = await scanFileForViruses(buffer, file.name);

    // Check if file is infected
    if (!scanResult.isClean) {
      console.error(`🚨 MALICIOUS FILE BLOCKED: ${file.name}`);
      console.error(`   Threat: ${scanResult.threatFound}`);
      console.error(`   Engine: ${scanResult.engine}`);
      console.error(`   Scan time: ${scanResult.scanTime}ms`);

      return {
        success: false,
        error: `File contains a virus: ${scanResult.threatFound}. Upload blocked for security reasons.`,
        scanResult: {
          scanned: true,
          engine: scanResult.engine,
          threatFound: scanResult.threatFound
        }
      };
    }

    // Log scan result
    if (scanResult.engine !== 'disabled') {
      console.log(`✅ Virus scan passed for ${file.name} (${scanResult.scanTime}ms, engine: ${scanResult.engine})`);
    }

    // Ensure avatars directory exists
    if (!existsSync(AVATAR_DIR)) {
      await mkdir(AVATAR_DIR, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `avatar-${timestamp}-${randomString}.${extension}`;
    const filepath = join(AVATAR_DIR, filename);

    // Write buffer to disk
    await writeFile(filepath, buffer);

    // Return secure API URL (not direct public path)
    const url = `/api/files/avatars/${filename}`;
    return {
      success: true,
      url,
      scanResult: {
        scanned: scanResult.engine !== 'disabled',
        engine: scanResult.engine,
        threatFound: null
      }
    };
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return {
      success: false,
      error: 'Failed to upload avatar. Please try again.'
    };
  }
}

/**
 * Deletes an avatar file from the filesystem
 * @param url The URL of the avatar to delete
 */
export async function deleteAvatar(url: string): Promise<void> {
  try {
    const filename = url.split('/').pop();
    if (filename) {
      const filepath = join(AVATAR_DIR, filename);
      const { unlink } = await import('fs/promises');
      await unlink(filepath);
    }
  } catch (error) {
    console.error('Error deleting avatar:', error);
    // Don't throw - avatar deletion is not critical
  }
}
