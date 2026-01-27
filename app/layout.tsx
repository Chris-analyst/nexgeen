import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Outfit, Inter } from 'next/font/google';
import { getUser } from '@/lib/db/queries';
import { SWRConfig } from 'swr';
import { CartProvider } from '@/lib/cart/cart-context';
import MainNavigation from '@/components/main-navigation';
import Footer from '@/components/footer';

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
            <MainNavigation />
            {children}
            <Footer />
          </SWRConfig>
        </CartProvider>
      </body>
    </html>
  );
}
