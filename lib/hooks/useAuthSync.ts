'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import useSWR, { mutate } from 'swr';

const AUTH_CHANNEL = 'nexgeen-auth-sync';
const AUTH_EVENT_KEY = 'nexgeen-auth-event';

type AuthEventType = 'logout' | 'login' | 'session-refresh';

interface AuthEvent {
  type: AuthEventType;
  timestamp: number;
}

/**
 * Hook to sync authentication state across multiple browser tabs
 * Uses BroadcastChannel API (modern browsers) with localStorage fallback
 *
 * This ensures that when a user logs out in one tab, all other tabs
 * are also logged out and redirected appropriately.
 */
export function useAuthSync() {
  const router = useRouter();
  const channelRef = useRef<BroadcastChannel | null>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    // Prevent multiple initialization
    if (isInitialized.current) return;
    isInitialized.current = true;

    // Initialize BroadcastChannel
    let channel: BroadcastChannel | null = null;

    try {
      channel = new BroadcastChannel(AUTH_CHANNEL);
      channelRef.current = channel;

      console.log('[AuthSync] BroadcastChannel initialized');

      // Listen for messages from other tabs
      channel.addEventListener('message', (event: MessageEvent<AuthEvent>) => {
        handleAuthEvent(event.data);
      });
    } catch (error) {
      // BroadcastChannel not supported (e.g., non-secure context in some browsers)
      console.warn('[AuthSync] BroadcastChannel not supported, falling back to localStorage events', error);
    }

    // Fallback: Listen for localStorage events (works across all browsers)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === AUTH_EVENT_KEY && event.newValue) {
        try {
          const authEvent = JSON.parse(event.newValue) as AuthEvent;
          handleAuthEvent(authEvent);
        } catch (error) {
          console.error('[AuthSync] Failed to parse auth event from localStorage', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Cleanup function
    return () => {
      if (channel) {
        channel.close();
        console.log('[AuthSync] BroadcastChannel closed');
      }
      window.removeEventListener('storage', handleStorageChange);
      isInitialized.current = false;
    };
  }, [router]);

  /**
   * Handle authentication events from other tabs
   */
  const handleAuthEvent = (event: AuthEvent) => {
    console.log('[AuthSync] Received auth event:', event.type, 'at', new Date(event.timestamp).toISOString());

    // Ignore old events (more than 5 seconds ago)
    const eventAge = Date.now() - event.timestamp;
    if (eventAge > 5000) {
      console.log('[AuthSync] Ignoring old event:', eventAge, 'ms ago');
      return;
    }

    switch (event.type) {
      case 'logout':
        handleLogout();
        break;
      case 'login':
        handleLogin();
        break;
      case 'session-refresh':
        handleSessionRefresh();
        break;
      default:
        console.warn('[AuthSync] Unknown auth event type:', event);
    }
  };

  /**
   * Handle logout from another tab
   */
  const handleLogout = async () => {
    console.log('[AuthSync] Handling logout from another tab');

    try {
      // Call API to clear session cookie server-side
      await fetch('/api/auth/logout', { method: 'POST' });
      console.log('[AuthSync] Session cookie cleared via API');
    } catch (error) {
      console.error('[AuthSync] Failed to clear session via API:', error);
    }

    // Clear SWR cache
    mutate(() => true, undefined, false);

    // Use hard redirect to force middleware check
    // This ensures the user is redirected if logged out
    window.location.href = '/';
  };

  /**
   * Handle login from another tab
   */
  const handleLogin = () => {
    console.log('[AuthSync] Handling login from another tab');
    // Refresh the current route to update authentication state
    router.refresh();
  };

  /**
   * Handle session refresh from another tab
   */
  const handleSessionRefresh = () => {
    console.log('[AuthSync] Handling session refresh from another tab');
    // Refresh the current route to update authentication state
    router.refresh();
  };

  return {
    broadcastLogout: () => broadcastAuthEvent('logout'),
    broadcastLogin: () => broadcastAuthEvent('login'),
    broadcastSessionRefresh: () => broadcastAuthEvent('session-refresh'),
  };
}

/**
 * Broadcast an authentication event to all other tabs
 * Uses both BroadcastChannel and localStorage for maximum compatibility
 */
export function broadcastAuthEvent(type: AuthEventType) {
  const event: AuthEvent = {
    type,
    timestamp: Date.now(),
  };

  console.log('[AuthSync] Broadcasting auth event:', type);

  // Try BroadcastChannel first
  try {
    const channel = new BroadcastChannel(AUTH_CHANNEL);
    channel.postMessage(event);
    channel.close();
  } catch (error) {
    console.warn('[AuthSync] BroadcastChannel not available', error);
  }

  // Fallback: Use localStorage (triggers 'storage' event in other tabs)
  try {
    localStorage.setItem(AUTH_EVENT_KEY, JSON.stringify(event));
    // Immediately remove to trigger the event without keeping data
    setTimeout(() => {
      localStorage.removeItem(AUTH_EVENT_KEY);
    }, 100);
  } catch (error) {
    console.error('[AuthSync] Failed to broadcast via localStorage', error);
  }
}
