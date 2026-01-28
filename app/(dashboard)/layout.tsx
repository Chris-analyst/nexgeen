'use client';

import Link from 'next/link';
import { use, useState, useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Home, LogOut, Menu, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { signOut } from '@/app/(login)/actions';
import { useRouter } from 'next/navigation';
import { User } from '@/lib/db/schema';
import useSWR, { mutate } from 'swr';
import { useAuthSync } from '@/lib/hooks/useAuthSync';
import { CartIcon } from '@/components/cart/cart-icon';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function MobileUserMenu({ closeMenu }: { closeMenu: () => void }) {
  const { data: user } = useSWR<User>('/api/user', fetcher);
  const router = useRouter();
  const { broadcastLogout } = useAuthSync();

  async function handleSignOut() {
    broadcastLogout();
    await new Promise(resolve => setTimeout(resolve, 100));
    await signOut();
    mutate('/api/user');
    router.push('/');
    closeMenu();
  }

  if (!user) {
    return (
      <div className="flex flex-col space-y-3">
        <Link
          href="/pricing"
          className="text-base font-medium text-gray-700 hover:text-gray-900 py-2"
          onClick={closeMenu}
        >
          Pricing
        </Link>
        <Button
          asChild
          className="rounded-full w-full min-h-[44px]"
          onClick={closeMenu}
        >
          <Link href="/sign-up">Sign Up</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-3">
      <Link
        href="/dashboard"
        className="flex items-center text-base font-medium text-gray-700 hover:text-gray-900 py-2"
        onClick={closeMenu}
      >
        <Home className="mr-2 h-5 w-5" />
        <span>Dashboard</span>
      </Link>
      <button
        type="button"
        onClick={handleSignOut}
        className="flex items-center w-full text-base font-medium text-gray-700 hover:text-gray-900 py-2 text-left"
      >
        <LogOut className="mr-2 h-5 w-5" />
        <span>Sign out</span>
      </button>
    </div>
  );
}

function UserMenu() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: user } = useSWR<User>('/api/user', fetcher);
  const router = useRouter();
  const { broadcastLogout } = useAuthSync();

  async function handleSignOut() {
    // Broadcast logout to all other tabs BEFORE calling server action
    broadcastLogout();

    // Small delay to ensure broadcast goes through
    await new Promise(resolve => setTimeout(resolve, 100));

    // Then call server action to clear session
    await signOut();
    mutate('/api/user');
    router.push('/');
  }

  if (!user) {
    return (
      <>
        <Link
          href="/pricing"
          className="text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          Pricing
        </Link>
        <Button asChild>
          <Link href="/sign-up">Sign Up</Link>
        </Button>
      </>
    );
  }

  const defaultAvatarUrl = '/default-avatar.svg';

  return (
    <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <DropdownMenuTrigger>
        <Avatar className="cursor-pointer size-9">
          <AvatarImage
            src={user.avatarUrl || defaultAvatarUrl}
            alt={user.name || 'User avatar'}
          />
          <AvatarFallback>
            {user.name
              ? user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)
              : user.email[0].toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="flex flex-col gap-1">
        <DropdownMenuItem className="cursor-pointer">
          <Link href="/dashboard" className="flex w-full items-center">
            <Home className="mr-2 h-4 w-4" />
            <span>Dashboard</span>
          </Link>
        </DropdownMenuItem>
        <form action={handleSignOut} className="w-full">
          <button type="submit" className="flex w-full">
            <DropdownMenuItem className="w-full flex-1 cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle ESC key to close mobile menu
  useEffect(() => {
    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="border-b border-gray-200 sticky top-0 bg-white z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 bg-[#001A33] rounded-md">
              <span className="text-[#F8FF00] font-bold text-xl">N</span>
            </div>
            <span className="text-2xl font-bold text-[#001A33]">
              NexGeen
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/programs" className="text-sm font-medium text-gray-700 hover:text-gray-900">
              Programs
            </Link>
            <CartIcon />
            <Suspense fallback={<div className="h-9" />}>
              <UserMenu />
            </Suspense>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-md text-gray-700 hover:bg-gray-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gray-200 pt-4">
            <nav className="flex flex-col space-y-3">
              <Link
                href="/programs"
                className="text-base font-medium text-gray-700 hover:text-gray-900 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Programs
              </Link>
              <div className="py-2">
                <Suspense fallback={<div className="h-9" />}>
                  <MobileUserMenu closeMenu={() => setMobileMenuOpen(false)} />
                </Suspense>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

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
      <Header />
      <div id="main-content" tabIndex={-1}>
        {children}
      </div>
    </section>
  );
}
