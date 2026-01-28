'use client';

import { useAuthSync } from '@/lib/hooks/useAuthSync';

export default function Layout({ children }: { children: React.ReactNode }) {
  // Initialize auth sync at layout level to catch events from other tabs
  useAuthSync();

  return (
    <section className="flex flex-col min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#001A33] focus:text-[#F8FF00] focus:rounded-md focus:font-semibold focus:outline-none focus:ring-2 focus:ring-[#0E7490] focus:ring-offset-2"
      >
        Skip to main content
      </a>
      <div id="main-content" tabIndex={-1}>
        {children}
      </div>
    </section>
  );
}
