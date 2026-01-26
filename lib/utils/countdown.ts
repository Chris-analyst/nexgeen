/**
 * Format time remaining as a human-readable string
 * @param seconds - Number of seconds remaining
 * @returns Formatted string like "2d 3h 15m" or "45m 30s" or "Starting now"
 */
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) {
    return 'Starting now';
  }

  const days = Math.floor(seconds / (24 * 60 * 60));
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((seconds % (60 * 60)) / 60);
  const secs = Math.floor(seconds % 60);

  const parts: string[] = [];

  if (days > 0) {
    parts.push(`${days}d`);
  }
  if (hours > 0) {
    parts.push(`${hours}h`);
  }
  if (minutes > 0) {
    parts.push(`${minutes}m`);
  }
  if (secs > 0 && days === 0 && hours === 0) {
    parts.push(`${secs}s`);
  }

  return parts.length > 0 ? parts.join(' ') : 'Starting now';
}

/**
 * Calculate seconds remaining until a session date
 * @param sessionDate - Date of the session
 * @returns Number of seconds remaining (0 if session has started)
 */
export function getSecondsRemaining(sessionDate: Date): number {
  const now = new Date();
  const diff = sessionDate.getTime() - now.getTime();

  return Math.max(0, Math.floor(diff / 1000));
}

/**
 * Check if a live session has already started
 * @param sessionDate - Date of the session
 * @returns true if the session has started
 */
export function hasSessionStarted(sessionDate: Date): boolean {
  const now = new Date();
  return sessionDate.getTime() <= now.getTime();
}

/**
 * Get the status text for a live session
 * @param sessionDate - Date of the session
 * @param status - Database status of the session
 * @returns Status text to display
 */
export function getSessionStatusText(sessionDate: Date, status: string): string {
  if (status === 'cancelled') {
    return 'Cancelled';
  }

  if (status === 'completed') {
    return 'Completed';
  }

  if (status === 'live') {
    return 'Live Now';
  }

  if (hasSessionStarted(sessionDate)) {
    return 'Started';
  }

  const seconds = getSecondsRemaining(sessionDate);
  return formatTimeRemaining(seconds);
}
