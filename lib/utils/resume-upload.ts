import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const RESUME_DIR = join(process.cwd(), 'public', 'resumes');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['application/pdf'];

export interface ResumeUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Validates and uploads a resume PDF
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
    // Ensure resumes directory exists
    if (!existsSync(RESUME_DIR)) {
      await mkdir(RESUME_DIR, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const filename = `resume-${timestamp}-${randomString}.pdf`;
    const filepath = join(RESUME_DIR, filename);

    // Convert file to buffer and write to disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filepath, buffer);

    // Return public URL
    const url = `/resumes/${filename}`;
    return {
      success: true,
      url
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
