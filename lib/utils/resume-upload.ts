import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { scanFileForViruses } from './virus-scan';

const RESUME_DIR = join(process.cwd(), 'public', 'resumes');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['application/pdf'];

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

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const filename = `resume-${timestamp}-${randomString}.pdf`;
    const filepath = join(RESUME_DIR, filename);

    // Write buffer to disk
    await writeFile(filepath, buffer);

    // Return public URL
    const url = `/resumes/${filename}`;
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
 * @param url The URL of the resume to delete
 */
export async function deleteResume(url: string): Promise<void> {
  try {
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
