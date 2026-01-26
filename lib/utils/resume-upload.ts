import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { scanFileForViruses } from './virus-scan';
import { randomBytes } from 'crypto';

const RESUME_DIR = join(process.cwd(), 'storage', 'resumes');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['application/pdf'];

// Magic numbers for file type validation (prevents extension spoofing)
// https://en.wikipedia.org/wiki/List_of_file_signatures
const MAGIC_NUMBERS = {
  // PDF: %PDF (25 50 44 46)
  pdf: [0x25, 0x50, 0x44, 0x46],
} as const;

/**
 * Validates file type using magic numbers (prevents extension spoofing)
 * @param buffer The file buffer to validate
 * @param expectedType The expected file type ('pdf', etc.)
 * @returns true if file matches expected type, false otherwise
 */
function validateFileMagicNumber(buffer: Buffer, expectedType: keyof typeof MAGIC_NUMBERS): boolean {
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

export interface ResumeUploadResult {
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
 * Validates and uploads a resume PDF with optional virus scanning
 * @param file The file to upload
 * @returns Upload result with URL or error
 */
export async function uploadResume(file: File): Promise<ResumeUploadResult> {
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
      error: 'Only PDF files are allowed'
    };
  }

  try {
    // Convert file to buffer for scanning
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // SECURITY: Validate magic number (prevents .php renamed to .pdf)
    if (!validateFileMagicNumber(buffer, 'pdf')) {
      console.error(`🚨 SECURITY: File type spoofing detected: ${file.name}`);
      console.error(`   Claimed type: ${file.type}`);
      console.error(`   Actual magic number: ${buffer.slice(0, 4).toString('hex')}`);
      console.error(`   Expected PDF magic: ${Buffer.from(MAGIC_NUMBERS.pdf).toString('hex')}`);

      return {
        success: false,
        error: 'Invalid file format. File content does not match PDF format.'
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

    // Ensure resumes directory exists
    if (!existsSync(RESUME_DIR)) {
      await mkdir(RESUME_DIR, { recursive: true });
    }

    // Generate cryptographically unique filename (Feature #245: Fix race condition)
    // Use crypto.randomBytes instead of Math.random() + Date.now() to prevent collisions
    // in concurrent uploads. 16 bytes = 32 hex chars = statistically impossible to collide
    const timestamp = Date.now();
    const uniqueId = randomBytes(16).toString('hex');
    const filename = `resume-${timestamp}-${uniqueId}.pdf`;
    const filepath = join(RESUME_DIR, filename);

    // Write buffer to disk
    await writeFile(filepath, buffer);

    // Return secure API URL (not direct public path)
    const url = `/api/files/resumes/${filename}`;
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
    console.error('Error uploading resume:', error);
    return {
      success: false,
      error: 'Failed to upload resume. Please try again.'
    };
  }
}

/**
 * Deletes a resume file from the filesystem
 * @param url The URL of the resume to delete (can be old /resumes/ or new /api/files/resumes/ format)
 */
export async function deleteResume(url: string): Promise<void> {
  try {
    // Handle both old format (/resumes/file.pdf) and new format (/api/files/resumes/file.pdf)
    const filename = url.split('/').pop();
    if (filename) {
      const filepath = join(RESUME_DIR, filename);
      const { unlink } = await import('fs/promises');
      await unlink(filepath);
    }
  } catch (error) {
    console.error('Error deleting resume:', error);
    // Don't throw - resume deletion is not critical
  }
}
