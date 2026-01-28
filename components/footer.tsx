'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  const isHomepage = pathname === '/';

  return (
    <footer className="bg-[#001A33] text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-10 h-10 bg-[#001A33] rounded-md border border-[#F8FF00]">
                <span className="text-[#F8FF00] font-bold text-xl">N</span>
              </div>
              <span className="text-2xl font-bold text-white font-outfit">
                NexGeen
              </span>
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              Transforming tech careers through expert-led training and direct connections
              to top employers.
            </p>
            <div className="flex gap-4">
              <a
                href="https://cal.com/wizerflow/15min"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F8FF00] hover:text-[#00E5FF] transition-colors py-3 block"
              >
                Book Consultation
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/"
                  className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/programs"
                  className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                >
                  Programs
                </Link>
              </li>
              <li>
                <Link
                  href="/courses"
                  className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                >
                  Courses
                </Link>
              </li>
              <li>
                <Link
                  href="/placement"
                  className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                >
                  For Candidates
                </Link>
              </li>
              <li>
                <Link
                  href="/employers"
                  className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                >
                  For Employers
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/about"
                  className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                >
                  About Us
                </Link>
              </li>
              <li>
                {isHomepage ? (
                  <a
                    href="#contact"
                    className="text-gray-400 hover:text-[#F8FF00] transition-colors cursor-pointer py-3 block"
                  >
                    Contact
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                  >
                    Contact
                  </Link>
                )}
              </li>
              <li>
                <a
                  href="https://cal.com/wizerflow/15min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
                >
                  Consultation
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} NexGeen. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link
              href="/about"
              className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
            >
              About
            </Link>
            {isHomepage ? (
              <a
                href="#contact"
                className="text-gray-400 hover:text-[#F8FF00] transition-colors cursor-pointer py-3 block"
              >
                Contact
              </a>
            ) : (
              <Link
                href="/contact"
                className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
              >
                Contact
              </Link>
            )}
            <a
              href="https://cal.com/wizerflow/15min"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-[#F8FF00] transition-colors py-3 block"
            >
              Consultation
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
