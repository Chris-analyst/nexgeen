'use client';

import { ProgramsList } from './programs-list';
import { ProgramsSkeleton } from './programs-skeleton';
import { useState, useEffect } from 'react';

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

interface ProgramsPageClientProps {
  programs: Program[];
  isAuthenticated: boolean;
  error?: string;
  enrollmentRequired?: boolean;
  requiredProgramId?: string;
}

export function ProgramsPageClient({ programs, isAuthenticated, error, enrollmentRequired, requiredProgramId }: ProgramsPageClientProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [displayPrograms, setDisplayPrograms] = useState<Program[]>([]);

  useEffect(() => {
    // Simulate a brief loading state for better UX
    const timer = setTimeout(() => {
      setDisplayPrograms(programs);
      setIsLoading(false);
    }, 300); // 300ms delay to show skeleton

    return () => clearTimeout(timer);
  }, [programs]);

  if (isLoading) {
    return <ProgramsSkeleton />;
  }

  return (
    <ProgramsList
      programs={displayPrograms}
      isAuthenticated={isAuthenticated}
      error={error}
      enrollmentRequired={enrollmentRequired}
      requiredProgramId={requiredProgramId}
    />
  );
}
