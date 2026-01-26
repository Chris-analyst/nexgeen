'use client';

import { useState, useEffect } from 'react';
import { Clock, Video } from 'lucide-react';
import { formatTimeRemaining, getSecondsRemaining, hasSessionStarted } from '@/lib/utils/countdown';

interface SessionCountdownProps {
  sessionDate: Date;
  status: string;
  className?: string;
}

export function SessionCountdown({ sessionDate, status, className = '' }: SessionCountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState(() => getSecondsRemaining(sessionDate));
  const [hasStarted, setHasStarted] = useState(() => hasSessionStarted(sessionDate));

  useEffect(() => {
    // Update every second
    const interval = setInterval(() => {
      const remaining = getSecondsRemaining(sessionDate);
      const started = hasSessionStarted(sessionDate);

      setTimeRemaining(remaining);
      setHasStarted(started);

      // Clear interval if session has started
      if (started && remaining === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionDate]);

  // Don't show countdown if cancelled or completed
  if (status === 'cancelled') {
    return (
      <span className={`inline-flex items-center gap-1.5 text-sm text-red-600 ${className}`}>
        <span className="font-medium">Cancelled</span>
      </span>
    );
  }

  if (status === 'completed') {
    return (
      <span className={`inline-flex items-center gap-1.5 text-sm text-gray-500 ${className}`}>
        <span className="font-medium">Completed</span>
      </span>
    );
  }

  if (status === 'live' || (hasStarted && status === 'upcoming')) {
    return (
      <span className={`inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 animate-pulse ${className}`}>
        <Video className="h-4 w-4" />
        <span>Live Now</span>
      </span>
    );
  }

  const timeText = formatTimeRemaining(timeRemaining);

  // Show different styling based on urgency
  const getTimeColor = () => {
    if (timeRemaining < 300) return 'text-red-600'; // Less than 5 minutes
    if (timeRemaining < 3600) return 'text-orange-600'; // Less than 1 hour
    if (timeRemaining < 86400) return 'text-[#00E5FF]'; // Less than 1 day
    return 'text-green-600'; // More than 1 day
  };

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${getTimeColor()} ${className}`}>
      <Clock className="h-4 w-4" />
      <span className="font-medium">{timeText}</span>
    </span>
  );
}
