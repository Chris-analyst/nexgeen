import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const AVATAR_DIR = join(process.cwd(), 'public', 'avatars');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

export interface UploadAvatarResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Validates and uploads an avatar image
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

    // Convert file to buffer and write to disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filepath, buffer);

    // Return public URL
    const url = `/avatars/${filename}`;
    return {
      success: true,
      url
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
