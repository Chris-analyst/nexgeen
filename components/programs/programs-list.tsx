'use client';

import { ProgramCard } from './program-card';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { EmptyState } from '@/components/ui/empty-state';
import { FolderOpen } from 'lucide-react';

interface Program {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  selfPacedPrice: string;
  priceId: string;
  isFeatured: boolean;
  whatsIncluded: string[] | null;
}

interface ProgramsListProps {
  programs: Program[];
  isAuthenticated: boolean;
  error?: string;
}

export function ProgramsList({ programs, isAuthenticated, error }: ProgramsListProps) {
  const searchParams = useSearchParams();
  const [showError, setShowError] = useState(false);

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

        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">Training Programs</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Master in-demand skills with our comprehensive training programs
          </p>
        </div>

        {/* Programs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {programs.map((program) => (
            <ProgramCard
              key={program.id}
              {...program}
              isAuthenticated={isAuthenticated}
            />
          ))}
        </div>

        {/* Empty State */}
        {programs.length === 0 && (
          <EmptyState
            icon={<FolderOpen className="w-16 h-16" strokeWidth={1.5} />}
            title="No programs available"
            description="We're currently working on creating amazing training programs. Check back soon for new content!"
          />
        )}
      </div>
    </div>
  );
}
