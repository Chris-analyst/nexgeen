'use client';

import { ProgramCard } from './program-card';

interface Program {
  id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  selfPacedPrice: string;
  priceId: string;
  isFeatured: boolean;
  whatsIncluded?: string[];
}

interface ProgramsListProps {
  programs: Program[];
  isAuthenticated: boolean;
}

export function ProgramsList({ programs, isAuthenticated }: ProgramsListProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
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
          <div className="text-center py-16">
            <p className="text-xl text-gray-600 dark:text-gray-300">
              No programs available at the moment. Check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
