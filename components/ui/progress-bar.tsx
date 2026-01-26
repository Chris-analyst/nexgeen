'use client';

import React from 'react';

interface ProgressBarProps {
  progress: number; // 0-100
  message?: string;
  className?: string;
}

export function ProgressBar({ progress, message, className = '' }: ProgressBarProps) {
  // Clamp progress between 0 and 100
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className={`w-full ${className}`}>
      {message && (
        <p className="text-sm text-gray-700 mb-2 font-medium">
          {message}
        </p>
      )}
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className="bg-[#001A33] h-3 rounded-full transition-all duration-200 ease-in-out flex items-center justify-end pr-2"
          style={{ width: `${clampedProgress}%` }}
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {clampedProgress > 10 && (
            <span className="text-[10px] text-white font-bold">
              {Math.round(clampedProgress)}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
