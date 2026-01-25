'use client';

import { useEffect, useRef, useCallback } from 'react';

interface UseUnsavedChangesOptions {
  hasUnsavedChanges: boolean;
  message?: string;
}

/**
 * Hook to warn users when they try to leave a page with unsaved changes.
 * Handles both navigation within the app and browser navigation (back/forward/close).
 */
export function useUnsavedChanges({
  hasUnsavedChanges,
  message = 'You have unsaved changes. Are you sure you want to leave?'
}: UseUnsavedChangesOptions) {
  const originalMessage = useRef(message);

  // Handle browser navigation (back, forward, close, refresh)
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = message;
      return message;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges, message]);

  // Custom navigation blocker function
  const blockNavigation = useCallback((callback: () => void) => {
    if (!hasUnsavedChanges) {
      callback();
      return;
    }

    const confirmed = window.confirm(message);
    if (confirmed) {
      callback();
    }
  }, [hasUnsavedChanges, message]);

  return {
    blockNavigation,
    hasUnsavedChanges
  };
}
