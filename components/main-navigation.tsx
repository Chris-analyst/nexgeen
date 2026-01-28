'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, ChevronDown, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
}

export default function MainNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [jobSeekersDropdownOpen, setJobSeekersDropdownOpen] = useState(false);
  const [trainingSubmenuOpen, setTrainingSubmenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [focusedItemIndex, setFocusedItemIndex] = useState<number>(-1);
  const [dropdownClosedIntentionally, setDropdownClosedIntentionally] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const submenuRef = useRef<HTMLDivElement>(null);
  const jobSeekersButtonRef = useRef<HTMLButtonElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const dropdownItemRefs = useRef<(HTMLAnchorElement | HTMLButtonElement)[]>([]);
  const submenuItemRefs = useRef<(HTMLAnchorElement | HTMLButtonElement)[]>([]);

  // Helper function to check if a route is active
  const isActive = (href: string): boolean => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname === href || pathname.startsWith(href + '/');
  };

  // Fetch user data on mount and when route changes
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/user');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [pathname]); // Refetch on route changes to get latest auth state

  // Sign out function
  const signOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      router.push('/');
      router.refresh();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setDropdownClosedIntentionally(true);
        setMobileMenuOpen(false);
        setJobSeekersDropdownOpen(false);
        setTrainingSubmenuOpen(false);
        setUserDropdownOpen(false);
        setFocusedItemIndex(-1);
        // Reset the flag after a short delay
        setTimeout(() => setDropdownClosedIntentionally(false), 100);
      }
    }

    if (mobileMenuOpen || jobSeekersDropdownOpen || trainingSubmenuOpen || userDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen, jobSeekersDropdownOpen, trainingSubmenuOpen, userDropdownOpen]);

  // Handle Escape key to close dropdowns
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (userDropdownOpen) {
          setUserDropdownOpen(false);
        } else if (trainingSubmenuOpen) {
          setTrainingSubmenuOpen(false);
          setFocusedItemIndex(1); // Focus back on Training item
        } else if (jobSeekersDropdownOpen) {
          setJobSeekersDropdownOpen(false);
          setFocusedItemIndex(-1);
          jobSeekersButtonRef.current?.focus();
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        }
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [userDropdownOpen, trainingSubmenuOpen, jobSeekersDropdownOpen, mobileMenuOpen]);

  // Focus trap in dropdown
  const handleKeyDown = useCallback((event: React.KeyboardEvent, dropdownType: 'main' | 'submenu') => {
    const items = dropdownType === 'main' ? dropdownItemRefs.current : submenuItemRefs.current;
    const currentIndex = focusedItemIndex;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (currentIndex + 1) % items.length;
      setFocusedItemIndex(nextIndex);
      items[nextIndex]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
      setFocusedItemIndex(prevIndex);
      items[prevIndex]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      setFocusedItemIndex(0);
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      setFocusedItemIndex(items.length - 1);
      items[items.length - 1]?.focus();
    }
  }, [focusedItemIndex]);

  // Toggle Job Seekers dropdown
  const toggleJobSeekersDropdown = () => {
    const newState = !jobSeekersDropdownOpen;
    setJobSeekersDropdownOpen(newState);
    setTrainingSubmenuOpen(false);
    if (newState) {
      setFocusedItemIndex(0);
      // Focus first item after dropdown opens
      setTimeout(() => {
        dropdownItemRefs.current[0]?.focus();
      }, 100);
    }
  };

  // Handle Job Seekers button keydown
  const handleJobSeekersKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      toggleJobSeekersDropdown();
    }
  };

  // Toggle Training submenu
  const toggleTrainingSubmenu = () => {
    const newState = !trainingSubmenuOpen;
    setTrainingSubmenuOpen(newState);
    if (newState) {
      setFocusedItemIndex(0);
      // Focus first item in submenu
      setTimeout(() => {
        submenuItemRefs.current[0]?.focus();
      }, 100);
    }
  };

  // Handle Training button keydown
  const handleTrainingKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      toggleTrainingSubmenu();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setTrainingSubmenuOpen(false);
    }
  };

  const navItems = [
    { name: 'Home', href: '/' },
    {
      name: 'Job Seekers',
      href: '/placement',
      hasDropdown: true,
      dropdownItems: [
        { name: 'Job Board', href: '/jobs' },
        { name: 'Browse Candidates', href: '/candidates' },
        { name: 'Become a Candidate', href: '/placement' },
        {
          name: 'Training',
          href: '/programs',
          hasSubmenu: true,
          submenuItems: [
            { name: 'Programs', href: '/programs' },
            { name: 'Courses', href: '/courses' },
          ],
        },
      ],
    },
    { name: 'For Employers', href: '/employers' },
    { name: 'Programs', href: '/programs' },
  ];

  return (
    <nav ref={navRef} className="sticky top-0 z-50 w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Left side */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2 py-2">
              <div className="flex items-center justify-center w-10 h-10 bg-[#001A33] rounded-md">
                <span className="text-[#F8FF00] font-bold text-xl">N</span>
              </div>
              <span className="text-2xl font-bold text-[#001A33] font-outfit">
                NexGeen
              </span>
            </Link>
          </div>

          {/* Desktop Menu - Center */}
          <div className="hidden md:flex md:items-center md:space-x-8">
            {navItems.map((item) =>
              item.hasDropdown ? (
                <div
                  key={item.name}
                  className="relative"
                  ref={dropdownRef}
                  onMouseEnter={() => !dropdownClosedIntentionally && setJobSeekersDropdownOpen(true)}
                  onMouseLeave={() => !dropdownClosedIntentionally && setJobSeekersDropdownOpen(false)}
                >
                  <button
                    ref={jobSeekersButtonRef}
                    className="text-gray-700 hover:text-[#0E7490] px-3 py-2 text-base font-medium transition-colors duration-200 min-h-[44px] flex items-center gap-1 bg-transparent border-0 cursor-pointer"
                    aria-expanded={jobSeekersDropdownOpen}
                    aria-haspopup="true"
                    onClick={toggleJobSeekersDropdown}
                    onKeyDown={handleJobSeekersKeyDown}
                  >
                    {item.name}
                    <ChevronDown className="h-4 w-4 transition-transform duration-200" />
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {jobSeekersDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="absolute left-0 mt-0 w-56 rounded-md shadow-lg bg-white border border-gray-200 py-1 z-50"
                        role="menu"
                        aria-orientation="vertical"
                        aria-labelledby="job-seekers-menu"
                        onKeyDown={(e) => handleKeyDown(e, 'main')}
                      >
                      {item.dropdownItems?.map((dropdownItem, index) => {
                        // Check if this item has a submenu
                        if ('hasSubmenu' in dropdownItem && dropdownItem.hasSubmenu) {
                          return (
                            <div
                              key={dropdownItem.name}
                              className="relative"
                              ref={submenuRef}
                              onMouseEnter={() => !dropdownClosedIntentionally && setTrainingSubmenuOpen(true)}
                              onMouseLeave={() => !dropdownClosedIntentionally && setTrainingSubmenuOpen(false)}
                            >
                              <button
                                ref={(el) => {
                                  if (el) dropdownItemRefs.current[index] = el;
                                }}
                                className="w-full text-left block px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-[#0E7490] transition-colors duration-150 min-h-[44px] flex items-center justify-between"
                                role="menuitem"
                                aria-haspopup="true"
                                aria-expanded={trainingSubmenuOpen}
                                onClick={toggleTrainingSubmenu}
                                onKeyDown={handleTrainingKeyDown}
                              >
                                <span>{dropdownItem.name}</span>
                                <ChevronDown className="h-4 w-4 transition-transform duration-200 rotate-[-90deg]" />
                              </button>

                              {/* Submenu */}
                              <AnimatePresence>
                                {trainingSubmenuOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                                    className="absolute left-full top-0 ml-1 w-48 rounded-md shadow-lg bg-white border border-gray-200 py-1 z-50"
                                    role="menu"
                                    aria-orientation="vertical"
                                  >
                                  {'submenuItems' in dropdownItem && dropdownItem.submenuItems?.map((submenuItem, subIndex) => (
                                    <Link
                                      key={submenuItem.name}
                                      href={submenuItem.href}
                                      ref={(el) => {
                                        if (el) submenuItemRefs.current[subIndex] = el;
                                      }}
                                      className={`block px-4 py-3 text-base transition-colors duration-150 min-h-[44px] flex items-center ${
                                        isActive(submenuItem.href)
                                          ? 'bg-[#0E7490] text-white'
                                          : 'text-gray-700 hover:bg-gray-50 hover:text-[#0E7490]'
                                        }`}
                                      role="menuitem"
                                      tabIndex={trainingSubmenuOpen ? 0 : -1}
                                      aria-current={isActive(submenuItem.href) ? 'page' : undefined}
                                    >
                                      {submenuItem.name}
                                    </Link>
                                  ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        }

                        // Regular dropdown item without submenu
                        return (
                          <Link
                            key={dropdownItem.name}
                            href={dropdownItem.href}
                            ref={(el) => {
                              if (el) dropdownItemRefs.current[index] = el;
                            }}
                            className={`block px-4 py-3 text-base transition-colors duration-150 min-h-[44px] flex items-center ${
                              isActive(dropdownItem.href)
                                ? 'bg-[#0E7490] text-white'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-[#0E7490]'
                              }`}
                            role="menuitem"
                            tabIndex={jobSeekersDropdownOpen ? 0 : -1}
                            aria-current={isActive(dropdownItem.href) ? 'page' : undefined}
                          >
                            {dropdownItem.name}
                          </Link>
                        );
                      })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                'isAnchor' in item && item.isAnchor ? (
                  <a
                    key={item.name}
                    href={item.href}
                    className="px-3 py-2 text-base font-medium transition-colors duration-200 min-h-[44px] flex items-center text-gray-700 hover:text-[#0E7490] cursor-pointer"
                  >
                    {item.name}
                  </a>
                ) : (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`px-3 py-2 text-base font-medium transition-colors duration-200 min-h-[44px] flex items-center ${
                      isActive(item.href)
                        ? 'text-[#0E7490] border-b-2 border-[#0E7490]'
                        : 'text-gray-700 hover:text-[#0E7490]'
                    }`}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                  >
                    {item.name}
                  </Link>
                )
              )
            )}
          </div>

          {/* Auth Buttons - Right side */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            {loading ? (
              // Loading state
              <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse"></div>
            ) : user ? (
              // User is authenticated - show avatar dropdown
              <div
                className="relative"
                ref={userDropdownRef}
                onMouseEnter={() => !dropdownClosedIntentionally && setUserDropdownOpen(true)}
                onMouseLeave={() => !dropdownClosedIntentionally && setUserDropdownOpen(false)}
              >
                <button
                  className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#0E7490] rounded-full"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-expanded={userDropdownOpen}
                  aria-haspopup="true"
                >
                  <div className="w-10 h-10 rounded-full bg-[#001A33] flex items-center justify-center text-[#F8FF00] font-semibold text-sm">
                    {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className={`h-4 w-4 text-gray-600 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* User Dropdown Menu */}
                <AnimatePresence>
                  {userDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white border border-gray-200 py-1 z-50"
                      role="menu"
                      aria-orientation="vertical"
                    >
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">
                          {user.name || 'User'}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user.email}
                        </p>
                        <p className="text-xs text-[#0E7490] mt-1 capitalize">
                          {user.role}
                        </p>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150 min-h-[44px]"
                          role="menuitem"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          <User className="h-4 w-4" />
                          Dashboard
                        </Link>
                        <button
                          onClick={() => {
                            signOut();
                            setUserDropdownOpen(false);
                          }}
                          className="flex items-center gap-3 w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150 min-h-[44px]"
                          role="menuitem"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              // User is NOT authenticated - show Login/Sign Up buttons
              <>
                <Link
                  href="/sign-in"
                  className="text-gray-700 hover:text-[#0E7490] px-4 py-2 text-base font-medium transition-colors duration-200 min-h-[44px] flex items-center border border-transparent hover:border-gray-300 rounded-md"
                >
                  Login
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-[#0E7490] hover:bg-[#0C6490] text-white px-6 py-2 text-base font-medium transition-colors duration-200 min-h-[44px] flex items-center rounded-md shadow-sm hover:shadow"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-[#0E7490] hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#0E7490] min-h-[44px] min-w-[44px]"
              aria-expanded={mobileMenuOpen}
              aria-label="Main menu"
            >
              {mobileMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navItems.map((item) =>
              item.hasDropdown ? (
                <div key={item.name} className="space-y-1">
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px] flex items-center ${
                      isActive(item.href)
                        ? 'text-[#0E7490] bg-gray-50 border-l-4 border-[#0E7490]'
                        : 'text-gray-700'
                    }`}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                  >
                    {item.name}
                  </Link>
                  {item.dropdownItems?.map((dropdownItem) => {
                    // Check if this item has a submenu
                    if ('hasSubmenu' in dropdownItem && dropdownItem.hasSubmenu) {
                      return (
                        <div key={dropdownItem.name} className="space-y-1">
                          <Link
                            href={dropdownItem.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`hover:text-[#0E7490] hover:bg-gray-50 block px-6 py-2 text-sm min-h-[44px] flex items-center font-medium ${
                              isActive(dropdownItem.href)
                                ? 'text-[#0E7490] bg-gray-50 border-l-4 border-[#0E7490]'
                                : 'text-gray-600'
                            }`}
                            aria-current={isActive(dropdownItem.href) ? 'page' : undefined}
                          >
                            {dropdownItem.name}
                          </Link>
                          {'submenuItems' in dropdownItem && dropdownItem.submenuItems?.map((submenuItem) => (
                            <Link
                              key={submenuItem.name}
                              href={submenuItem.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`hover:text-[#0E7490] hover:bg-gray-50 block px-10 py-2 text-sm min-h-[44px] flex items-center ${
                                isActive(submenuItem.href)
                                  ? 'text-[#0E7490] bg-gray-50 border-l-4 border-[#0E7490]'
                                  : 'text-gray-500'
                              }`}
                              aria-current={isActive(submenuItem.href) ? 'page' : undefined}
                            >
                              {submenuItem.name}
                            </Link>
                          ))}
                        </div>
                      );
                    }

                    // Regular dropdown item without submenu
                    return (
                      <Link
                        key={dropdownItem.name}
                        href={dropdownItem.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`hover:text-[#0E7490] hover:bg-gray-50 block px-6 py-2 text-sm min-h-[44px] flex items-center ${
                          isActive(dropdownItem.href)
                            ? 'text-[#0E7490] bg-gray-50 border-l-4 border-[#0E7490]'
                            : 'text-gray-600'
                        }`}
                        aria-current={isActive(dropdownItem.href) ? 'page' : undefined}
                      >
                        {dropdownItem.name}
                      </Link>
                    );
                  })}
                </div>
              ) : (
                'isAnchor' in item && item.isAnchor ? (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px] flex items-center text-gray-700 w-full text-left cursor-pointer"
                  >
                    {item.name}
                  </a>
                ) : (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px] flex items-center ${
                      isActive(item.href)
                        ? 'text-[#0E7490] bg-gray-50 border-l-4 border-[#0E7490]'
                        : 'text-gray-700'
                    }`}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                  >
                    {item.name}
                  </Link>
                )
              )
            )}
            <div className="border-t border-gray-200 pt-4 pb-2 space-y-2">
              {loading ? (
                <div className="px-3 py-2">
                  <div className="w-full h-10 rounded-md bg-gray-200 animate-pulse"></div>
                </div>
              ) : user ? (
                // User is authenticated - show user info and sign out
                <>
                  <div className="px-3 py-2 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#001A33] flex items-center justify-center text-[#F8FF00] font-semibold text-sm">
                      {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {user.name || 'User'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-gray-700 hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px]"
                  >
                    <User className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-3 w-full text-left text-gray-700 hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                // User is NOT authenticated - show Login/Sign Up buttons
                <>
                  <Link
                    href="/sign-in"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-gray-700 hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px] flex items-center border border-gray-300 rounded-md"
                  >
                    Login
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setMobileMenuOpen(false)}
                    className="bg-[#0E7490] hover:bg-[#0C6490] text-white block px-3 py-2 text-base font-medium min-h-[44px] flex items-center justify-center rounded-md shadow-sm"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
