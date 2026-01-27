'use client';

import { ProgramCard } from './program-card';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { EmptyState } from '@/components/ui/empty-state';
import { FolderOpen } from 'lucide-react';
import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Program {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  selfPacedPrice: string;
  instructorLedPrice: string;
  priceId: string;
  type: string;
  isFeatured: boolean;
  whatsIncluded: string[] | null;
}

interface ProgramsListProps {
  programs: Program[];
  isAuthenticated: boolean;
  error?: string;
  enrollmentRequired?: boolean;
  requiredProgramId?: string;
}

export function ProgramsList({ programs, isAuthenticated, error, enrollmentRequired, requiredProgramId }: ProgramsListProps) {
  const searchParams = useSearchParams();
  const [showError, setShowError] = useState(false);
  const [showEnrollmentMessage, setShowEnrollmentMessage] = useState(false);
  const [programType, setProgramType] = useState<'self_paced' | 'instructor_led'>('self_paced');

  // Filter programs based on selected type
  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      // Show programs that match the selected type or are 'both'
      return program.type === programType || program.type === 'both';
    });
  }, [programs, programType]);

  useEffect(() => {
    if (searchParams.get('error')) {
      setShowError(true);
      // Auto-hide error after 5 seconds
      const timer = setTimeout(() => {
        setShowError(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  useEffect(() => {
    if (enrollmentRequired) {
      setShowEnrollmentMessage(true);
      // Auto-hide message after 8 seconds
      const timer = setTimeout(() => {
        setShowEnrollmentMessage(false);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [enrollmentRequired]);

  const errorMessage = searchParams.get('error') || error;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Error Alert */}
        {showError && errorMessage && (
          <div className="max-w-2xl mx-auto mb-8 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <svg
              className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-800">Purchase Error</h3>
              <p className="text-sm text-red-700 mt-1">{decodeURIComponent(errorMessage)}</p>
            </div>
            <button
              onClick={() => setShowError(false)}
              className="text-red-500 hover:text-red-700"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Enrollment Required Alert */}
        {showEnrollmentMessage && (
          <div className="max-w-2xl mx-auto mb-8 bg-amber-50 border border-amber-200 rounded-lg p-6 flex items-start gap-3">
            <svg
              className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-amber-900 mb-2">Enrollment Required</h3>
              <p className="text-sm text-amber-800">
                You must enroll in a program to access its lessons. Please purchase a program below to get started.
              </p>
              {requiredProgramId && (
                <p className="text-xs text-amber-700 mt-2">
                  👆 Scroll down to find the program and enroll
                </p>
              )}
            </div>
            <button
              onClick={() => setShowEnrollmentMessage(false)}
              className="text-amber-500 hover:text-amber-700"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">Training Programs</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Master in-demand skills with our comprehensive training programs
          </p>

          {/* Toggle Switch with Smooth Animation */}
          <div className="flex items-center justify-center gap-4">
            <motion.div
              className="inline-flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-1 relative"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              {/* Animated sliding background indicator */}
              <motion.div
                className="absolute h-[calc(100%-8px)] rounded-full bg-[#001A33]"
                initial={false}
                animate={{
                  x: programType === 'self_paced' ? 4 : 'calc(100% - 4px)',
                  scaleX: programType === 'self_paced' ? 1 : -1,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 30,
                  duration: 0.3,
                }}
                style={{
                  width: 'calc(50% - 4px)',
                  left: 0,
                }}
              />
              <button
                onClick={() => setProgramType('self_paced')}
                className={`relative z-10 px-8 py-3 rounded-full font-semibold transition-colors duration-250 ${
                  programType === 'self_paced'
                    ? 'text-[#F8FF00] shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
                style={{ transitionDuration: '250ms' }}
              >
                <motion.span
                  initial={false}
                  animate={{
                    scale: programType === 'self_paced' ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  Self-Paced
                </motion.span>
              </button>
              <button
                onClick={() => setProgramType('instructor_led')}
                className={`relative z-10 px-8 py-3 rounded-full font-semibold transition-colors duration-250 ${
                  programType === 'instructor_led'
                    ? 'text-[#F8FF00] shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
                style={{ transitionDuration: '250ms' }}
              >
                <motion.span
                  initial={false}
                  animate={{
                    scale: programType === 'instructor_led' ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  Instructor-Led
                </motion.span>
              </button>
            </motion.div>
          </div>
          <motion.p
            key={programType}
            className="text-sm text-gray-500 dark:text-gray-400 mt-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            Showing {filteredPrograms.length} {programType === 'self_paced' ? 'self-paced' : 'instructor-led'} program{filteredPrograms.length !== 1 ? 's' : ''}
          </motion.p>
        </div>

        {/* Programs Grid with Smooth Animation */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          layout
          transition={{
            duration: 0.3,
            ease: 'easeInOut',
          }}
        >
          <AnimatePresence mode="popLayout">
            {filteredPrograms.map((program, index) => (
              <motion.div
                key={program.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                transition={{
                  duration: 0.25,
                  delay: index * 0.03,
                  ease: 'easeOut',
                }}
              >
                <ProgramCard
                  {...program}
                  programType={programType}
                  isAuthenticated={isAuthenticated}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State with Animation */}
        <AnimatePresence mode="wait">
          {filteredPrograms.length === 0 && (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <EmptyState
                icon={<FolderOpen className="w-16 h-16" strokeWidth={1.5} />}
                title={`No ${programType === 'self_paced' ? 'self-paced' : 'instructor-led'} programs available`}
                description="We're currently working on creating amazing training programs. Check back soon for new content!"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
