/**
 * Simple in-memory mutex for preventing concurrent file uploads per user
 * Feature #245: Handle concurrent file uploads correctly
 */

interface UploadLock {
  userId: string;
  timestamp: number;
}

// In-memory store of active upload locks (userId -> timestamp)
const activeUploads = new Map<string, number>();

// Lock timeout in milliseconds (5 minutes)
const LOCK_TIMEOUT = 5 * 60 * 1000;

/**
 * Acquires an upload lock for a specific user
 * @param userId The user ID to lock uploads for
 * @returns true if lock acquired, false if upload already in progress
 */
export function acquireUploadLock(userId: string): boolean {
  // Clean up expired locks first
  cleanupExpiredLocks();

  // Check if user already has an upload in progress
  const existingLock = activeUploads.get(userId);
  if (existingLock) {
    const timeSinceLock = Date.now() - existingLock;
    if (timeSinceLock < LOCK_TIMEOUT) {
      // Lock is still active
      console.log(`⚠️  Upload already in progress for user ${userId}`);
      return false;
    }
  }

  // Acquire lock
  activeUploads.set(userId, Date.now());
  console.log(`✅ Upload lock acquired for user ${userId}`);
  return true;
}

/**
 * Releases an upload lock for a specific user
 * @param userId The user ID to release the lock for
 */
export function releaseUploadLock(userId: string): void {
  const deleted = activeUploads.delete(userId);
  if (deleted) {
    console.log(`✅ Upload lock released for user ${userId}`);
  }
}

/**
 * Cleans up expired locks (older than LOCK_TIMEOUT)
 * Called automatically before acquiring new locks
 */
function cleanupExpiredLocks(): void {
  const now = Date.now();
  const keysToDelete: string[] = [];

  activeUploads.forEach((timestamp, userId) => {
    const age = now - timestamp;
    if (age > LOCK_TIMEOUT) {
      console.log(`🧹 Cleaning up expired upload lock for user ${userId} (age: ${Math.floor(age / 1000)}s)`);
      keysToDelete.push(userId);
    }
  });

  // Delete expired locks
  keysToDelete.forEach(userId => activeUploads.delete(userId));
}

/**
 * Gets the number of active upload locks (for monitoring)
 * @returns Count of active locks
 */
export function getActiveUploadCount(): number {
  cleanupExpiredLocks();
  return activeUploads.size;
}

/**
 * Checks if a user has an active upload lock
 * @param userId The user ID to check
 * @returns true if user has an active upload in progress
 */
export function hasActiveUpload(userId: string): boolean {
  cleanupExpiredLocks();
  const lockTime = activeUploads.get(userId);
  if (!lockTime) return false;

  const age = Date.now() - lockTime;
  return age < LOCK_TIMEOUT;
}
