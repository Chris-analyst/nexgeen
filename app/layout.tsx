import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Outfit } from 'next/font/google';
import { getUser } from '@/lib/db/queries';
import { SWRConfig } from 'swr';

export const metadata: Metadata = {
  title: 'NexGeen - Tech Recruitment & Training Platform',
  description: 'Transform your career with expert-led tech training and connect with top employers.'
};

export const viewport: Viewport = {
  maximumScale: 1
};

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} font-sans antialiased`}
    >
      <body className="min-h-screen bg-white text-gray-900">
        <SWRConfig
          value={{
            fallback: {
              '/api/user': getUser(),
            }
          }}
        >
          {children}
        </SWRConfig>
      </body>
    </html>
  );
}
