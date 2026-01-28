'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export function StudentHero() {
  return (
    <section className="py-12 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <motion.h2
            className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight mb-6"
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            Transform Your Tech Career
            <span className="block text-[#0E7490]">With NexGeen</span>
          </motion.h2>
          <motion.p
            className="text-lg text-gray-600 max-w-3xl mx-auto mb-8"
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          >
            Expert-led training programs, hands-on projects, and direct connections to top employers.
            Your path to a successful tech career starts here.
          </motion.p>
          <motion.div
            className="flex gap-4 justify-center flex-wrap"
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
          >
            <Link href="/programs">
              <button className="min-h-[44px] bg-[#001A33] text-[#F8FF00] px-8 py-3 rounded-md font-semibold hover:bg-[#001A33]/90 transition-colors duration-200 flex items-center gap-2">
                Explore Programs
                <ArrowRight className="h-5 w-5" />
              </button>
            </Link>
            <Link href="/placement">
              <button className="min-h-[44px] border-2 border-[#001A33] text-[#001A33] px-8 py-3 rounded-md font-semibold hover:bg-[#001A33] hover:text-[#F8FF00] transition-colors duration-200">
                Become a Candidate
              </button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
