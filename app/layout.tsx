import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Outfit, Inter } from 'next/font/google';
import { getUser } from '@/lib/db/queries';
import { SWRConfig } from 'swr';
import { CartProvider } from '@/lib/cart/cart-context';
import MainNavigation from '@/components/main-navigation';
import Footer from '@/components/footer';
import ChatWidget from '@/components/ChatWidget';

export const metadata: Metadata = {
  title: 'NexGeen - Tech Recruitment & Training Platform',
  description: 'Transform your career with expert-led tech training and connect with top employers.',
  icons: {
    icon: '/favicon_nobg.png',
  },
};

export const viewport: Viewport = {
  maximumScale: 1
};

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
  weight: ['700'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['400'],
});

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen bg-white text-gray-900">
        <CartProvider>
          <SWRConfig
            value={{
              fallback: {
                '/api/user': getUser(),
              }
            }}
          >
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#001A33] focus:text-[#F8FF00] focus:rounded-md focus:font-semibold focus:outline-none focus:ring-2 focus:ring-[#0E7490] focus:ring-offset-2"
            >
              Skip to main content
            </a>
            <MainNavigation />
            <div id="main-content" tabIndex={-1}>
              {children}
            </div>
            <Footer />
            <ChatWidget />
          </SWRConfig>
        </CartProvider>
      </body>
    </html>
  );
}
