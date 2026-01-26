import { Skeleton, CardSkeleton } from '@/components/ui/skeleton';

/**
 * Candidate card skeleton for the candidates page grid
 * Matches the layout of actual candidate cards
 */
export function CandidateCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      {/* Name skeleton */}
      <div className="mb-3">
        <Skeleton className="w-3/4 h-5 mb-2" />
        {/* Location skeleton */}
        <Skeleton className="w-1/2 h-4" />
      </div>

      {/* Badges skeleton */}
      <div className="flex flex-wrap gap-2 mb-3">
        <Skeleton className="w-20 h-6 rounded-full" />
        <Skeleton className="w-16 h-6 rounded-full" />
      </div>

      {/* Skills section skeleton */}
      <div className="mb-3">
        <Skeleton className="w-16 h-4 mb-2" />
        <div className="flex flex-wrap gap-1">
          <Skeleton className="w-12 h-6 rounded" />
          <Skeleton className="w-16 h-6 rounded" />
          <Skeleton className="w-14 h-6 rounded" />
          <Skeleton className="w-10 h-6 rounded" />
        </div>
      </div>

      {/* Button skeleton */}
      <Skeleton className="w-full h-12 rounded-md" />
    </div>
  );
}

/**
 * Candidates grid skeleton - displays 8 placeholder cards
 * Matches the responsive grid layout of the candidates page
 */
export function CandidatesGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <CandidateCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Full candidates page skeleton including filters
 */
export function CandidatesPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="w-48 h-9 mb-2" />
          <Skeleton className="w-64 h-5" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i}>
                <Skeleton className="w-16 h-4 mb-1" />
                <Skeleton className="w-full h-11 rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Results count */}
        <div className="mb-4">
          <Skeleton className="w-48 h-5" />
        </div>

        {/* Candidates grid */}
        <CandidatesGridSkeleton />
      </div>
    </div>
  );
}
