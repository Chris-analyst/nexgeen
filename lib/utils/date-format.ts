/**
 * Formats a timestamp in the user's local timezone with a readable format.
 * Uses Intl.DateTimeFormat which automatically detects user's locale and timezone.
 *
 * @param dateString - ISO date string or Date object
 * @param includeTime - Whether to include time (default: true)
 * @returns Formatted date string (e.g., "Jan 15, 2025, 3:30 PM")
 *
 * @example
 * formatDateWithTimezone("2025-01-15T15:30:00Z")
 * // Returns: "Jan 15, 2025, 3:30 PM" (in user's local timezone)
 *
 * formatDateWithTimezone("2025-01-15T15:30:00Z", false)
 * // Returns: "Jan 15, 2025"
 */
export function formatDateWithTimezone(
  dateString: string | Date,
  includeTime: boolean = true
): string {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;

  // Check for invalid date
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }

  try {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    };

    if (includeTime) {
      options.hour = 'numeric';
      options.minute = '2-digit';
      options.hour12 = true;
    }

    // Use Intl.DateTimeFormat which automatically uses user's locale and timezone
    return new Intl.DateTimeFormat(undefined, options).format(date);
  } catch (error) {
    console.error('Error formatting date:', error);
    // Fallback to simple toLocaleString
    return date.toLocaleString();
  }
}

/**
 * Formats a date without time (just the date portion).
 *
 * @param dateString - ISO date string or Date object
 * @returns Formatted date string (e.g., "Jan 15, 2025")
 *
 * @example
 * formatDateOnly("2025-01-15T15:30:00Z")
 * // Returns: "Jan 15, 2025"
 */
export function formatDateOnly(dateString: string | Date): string {
  return formatDateWithTimezone(dateString, false);
}

/**
 * Formats a timestamp as a relative time (e.g., "2 hours ago").
 * Falls back to formatted date for dates older than a week.
 *
 * @param dateString - ISO date string or Date object
 * @returns Relative time string or formatted date
 *
 * @example
 * formatRelativeTime("2025-01-15T15:30:00Z") // if 2 hours ago
 * // Returns: "2 hours ago"
 *
 * formatRelativeTime("2025-01-01T15:30:00Z") // if 2 weeks ago
 * // Returns: "Jan 1, 2025"
 */
export function formatRelativeTime(dateString: string | Date): string {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;

  // Check for invalid date
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  // Less than a minute
  if (diffInSeconds < 60) {
    return 'just now';
  }

  // Less than an hour
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
  }

  // Less than a day
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  }

  // Less than a week
  if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return days === 1 ? '1 day ago' : `${days} days ago`;
  }

  // Older than a week - use formatted date
  return formatDateOnly(date);
}

/**
 * Formats a date range (e.g., for cohort start/end dates).
 *
 * @param startDate - Start date string or Date object
 * @param endDate - End date string or Date object
 * @returns Formatted date range string
 *
 * @example
 * formatDateRange("2025-01-15", "2025-03-15")
 * // Returns: "Jan 15, 2025 - Mar 15, 2025"
 */
export function formatDateRange(
  startDate: string | Date,
  endDate: string | Date
): string {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return 'Invalid date range';
  }

  return `${formatDateOnly(start)} - ${formatDateOnly(end)}`;
}
