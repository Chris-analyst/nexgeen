'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MainNavigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [jobSeekersDropdownOpen, setJobSeekersDropdownOpen] = useState(false);
  const [trainingSubmenuOpen, setTrainingSubmenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const submenuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMobileMenuOpen(false);
        setJobSeekersDropdownOpen(false);
        setTrainingSubmenuOpen(false);
      }
    }

    if (mobileMenuOpen || jobSeekersDropdownOpen || trainingSubmenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen, jobSeekersDropdownOpen, trainingSubmenuOpen]);

  const navItems = [
    { name: 'Home', href: '/' },
    {
      name: 'Job Seekers',
      href: '/placement',
      hasDropdown: true,
      dropdownItems: [
        { name: 'Job Board', href: '/candidates' },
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
            <Link href="/" className="flex items-center gap-2">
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
                  onMouseEnter={() => setJobSeekersDropdownOpen(true)}
                  onMouseLeave={() => setJobSeekersDropdownOpen(false)}
                >
                  <button
                    className="text-gray-700 hover:text-[#0E7490] px-3 py-2 text-base font-medium transition-colors duration-200 min-h-[44px] flex items-center gap-1 bg-transparent border-0 cursor-pointer"
                    aria-expanded={jobSeekersDropdownOpen}
                    aria-haspopup="true"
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
                      >
                      {item.dropdownItems?.map((dropdownItem) => {
                        // Check if this item has a submenu
                        if ('hasSubmenu' in dropdownItem && dropdownItem.hasSubmenu) {
                          return (
                            <div
                              key={dropdownItem.name}
                              className="relative"
                              ref={submenuRef}
                              onMouseEnter={() => setTrainingSubmenuOpen(true)}
                              onMouseLeave={() => setTrainingSubmenuOpen(false)}
                            >
                              <button
                                className="w-full text-left block px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-[#0E7490] transition-colors duration-150 min-h-[44px] flex items-center justify-between"
                                role="menuitem"
                                aria-haspopup="true"
                                aria-expanded={trainingSubmenuOpen}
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
                                  {'submenuItems' in dropdownItem && dropdownItem.submenuItems?.map((submenuItem) => (
                                    <Link
                                      key={submenuItem.name}
                                      href={submenuItem.href}
                                      className="block px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-[#0E7490] transition-colors duration-150 min-h-[44px] flex items-center"
                                      role="menuitem"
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
                            className="block px-4 py-3 text-base text-gray-700 hover:bg-gray-50 hover:text-[#0E7490] transition-colors duration-150 min-h-[44px] flex items-center"
                            role="menuitem"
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
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-gray-700 hover:text-[#0E7490] px-3 py-2 text-base font-medium transition-colors duration-200 min-h-[44px] flex items-center"
                >
                  {item.name}
                </Link>
              )
            )}
          </div>

          {/* Auth Buttons - Right side */}
          <div className="hidden md:flex md:items-center md:space-x-4">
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
                    className="text-gray-700 hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px] flex items-center"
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
                            className="text-gray-600 hover:text-[#0E7490] hover:bg-gray-50 block px-6 py-2 text-sm min-h-[44px] flex items-center font-medium"
                          >
                            {dropdownItem.name}
                          </Link>
                          {'submenuItems' in dropdownItem && dropdownItem.submenuItems?.map((submenuItem) => (
                            <Link
                              key={submenuItem.name}
                              href={submenuItem.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="text-gray-500 hover:text-[#0E7490] hover:bg-gray-50 block px-10 py-2 text-sm min-h-[44px] flex items-center"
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
                        className="text-gray-600 hover:text-[#0E7490] hover:bg-gray-50 block px-6 py-2 text-sm min-h-[44px] flex items-center"
                      >
                        {dropdownItem.name}
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-gray-700 hover:text-[#0E7490] hover:bg-gray-50 block px-3 py-2 text-base font-medium min-h-[44px] flex items-center"
                >
                  {item.name}
                </Link>
              )
            )}
            <div className="border-t border-gray-200 pt-4 pb-2 space-y-2">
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
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
