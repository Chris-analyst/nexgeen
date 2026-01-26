import { Skeleton, ImageSkeleton, TableRowSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * Admin program list item skeleton
 * Matches the layout of admin program cards
 */
export function AdminProgramListItemSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between">
        {/* Thumbnail skeleton */}
        <div className="flex-shrink-0 mr-6">
          <ImageSkeleton aspectRatio="video" className="w-32 h-24" />
        </div>

        {/* Content skeleton */}
        <div className="flex-1">
          <Skeleton className="w-1/3 h-6 mb-2" />
          <Skeleton className="w-full h-4 mb-1" />
          <Skeleton className="w-2/3 h-4 mb-2" />
          <div className="flex gap-2">
            <Skeleton className="w-16 h-5 rounded-full" />
            <Skeleton className="w-20 h-5 rounded-full" />
          </div>
        </div>

        {/* Actions skeleton */}
        <div className="ml-4 flex gap-2">
          <Skeleton className="w-20 h-10 rounded-md" />
          <Skeleton className="w-16 h-10 rounded-md" />
        </div>
      </div>
    </div>
  );
}

/**
 * Admin programs page skeleton
 */
export function AdminProgramsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Skeleton className="w-32 h-9 mb-2" />
            <Skeleton className="w-48 h-5" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="w-24 h-10 rounded-md" />
            <Skeleton className="w-28 h-10 rounded-md" />
          </div>
        </div>

        {/* Programs list */}
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <AdminProgramListItemSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Admin students table skeleton
 */
export function AdminStudentsTableSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      {/* Table header skeleton */}
      <div className="border-b border-gray-200 pb-3 mb-3">
        <div className="flex gap-6">
          {['Name', 'Email', 'Enrollments', 'Progress', 'Joined', 'Actions'].map((header, i) => (
            <Skeleton
              key={header}
              className={cn(
                'h-4 uppercase',
                i === 0 ? 'w-16' : i === 1 ? 'w-20' : i === 2 ? 'w-24' : i === 3 ? 'w-16' : i === 4 ? 'w-12' : 'w-16'
              )}
            />
          ))}
        </div>
      </div>

      {/* Table rows skeleton */}
      <div className="space-y-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-16 border-b border-gray-100">
            <div className="flex gap-6 items-center h-full">
              {/* Name */}
              <Skeleton className="w-24 h-4" />
              {/* Email */}
              <Skeleton className="w-32 h-4" />
              {/* Enrollments */}
              <Skeleton className="w-20 h-4" />
              {/* Progress */}
              <div className="flex items-center gap-2">
                <Skeleton className="w-20 h-2 rounded-full" />
                <Skeleton className="w-8 h-4" />
              </div>
              {/* Joined */}
              <Skeleton className="w-20 h-4" />
              {/* Actions */}
              <Skeleton className="w-16 h-8 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Admin students page skeleton
 */
export function AdminStudentsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Skeleton className="w-40 h-9 mb-2" />
          <Skeleton className="w-64 h-5" />
        </div>

        {/* Search filter */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <Skeleton className="w-20 h-4 mb-1" />
          <Skeleton className="w-full h-11 rounded-md" />
        </div>

        {/* Results count */}
        <div className="mb-4">
          <Skeleton className="w-56 h-5" />
        </div>

        {/* Students table */}
        <AdminStudentsTableSkeleton />
      </div>
    </div>
  );
}

/**
 * Admin consultations page skeleton
 */
export function AdminConsultationsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Skeleton className="w-48 h-9 mb-2" />
          <Skeleton className="w-72 h-5" />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Skeleton className="w-16 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <div className="flex-1">
              <Skeleton className="w-12 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <div className="flex-1">
              <Skeleton className="w-20 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="space-y-0">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-20 border-b border-gray-100 p-6">
                <div className="flex gap-4 items-center h-full">
                  <Skeleton className="w-32 h-5" />
                  <Skeleton className="w-40 h-4" />
                  <Skeleton className="w-24 h-6 rounded-full" />
                  <Skeleton className="w-28 h-4" />
                  <div className="ml-auto flex gap-2">
                    <Skeleton className="w-16 h-8 rounded-md" />
                    <Skeleton className="w-20 h-8 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Admin analytics page skeleton
 */
export function AdminAnalyticsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="w-48 h-9 mb-2" />
              <Skeleton className="w-64 h-5" />
            </div>
            <Skeleton className="w-28 h-10 rounded-md" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <Skeleton className="w-40 h-4 mb-4" />
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <Skeleton className="w-20 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <div className="flex-1 min-w-[200px]">
              <Skeleton className="w-20 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <div className="flex-1 min-w-[200px]">
              <Skeleton className="w-20 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <Skeleton className="w-24 h-10 rounded-md" />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-6">
              <Skeleton className="w-24 h-4 mb-2" />
              <Skeleton className="w-32 h-8 mb-2" />
              <Skeleton className="w-20 h-4" />
            </div>
          ))}
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <Skeleton className="w-32 h-5" />
          </div>
          <div className="divide-y divide-gray-100">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Skeleton className="w-48 h-5 mb-2" />
                    <Skeleton className="w-32 h-4" />
                  </div>
                  <Skeleton className="w-20 h-6 rounded-full" />
                  <Skeleton className="w-24 h-5 ml-4" />
                  <Skeleton className="w-16 h-8 rounded-md ml-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Admin applications page skeleton
 */
export function AdminApplicationsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Skeleton className="w-56 h-9 mb-2" />
          <Skeleton className="w-72 h-5" />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Skeleton className="w-16 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <div className="flex-1">
              <Skeleton className="w-12 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <div className="flex-1">
              <Skeleton className="w-20 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
          </div>
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <Skeleton className="w-40 h-5 mb-2" />
                  <Skeleton className="w-64 h-4 mb-2" />
                  <Skeleton className="w-48 h-4" />
                </div>
                <div className="flex gap-2 ml-4">
                  <Skeleton className="w-20 h-6 rounded-full" />
                  <Skeleton className="w-24 h-8 rounded-md" />
                  <Skeleton className="w-20 h-8 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Admin candidates page skeleton
 */
export function AdminCandidatesPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Skeleton className="w-40 h-9 mb-2" />
          <Skeleton className="w-64 h-5" />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Skeleton className="w-16 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <Skeleton className="w-24 h-10 rounded-md" />
          </div>
        </div>

        {/* Candidates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-6">
              <Skeleton className="w-32 h-5 mb-2" />
              <Skeleton className="w-48 h-4 mb-3" />
              <div className="flex gap-2 mb-3">
                <Skeleton className="w-20 h-6 rounded-full" />
                <Skeleton className="w-16 h-6 rounded-full" />
              </div>
              <Skeleton className="w-full h-8 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Admin enrollments page skeleton
 */
export function AdminEnrollmentsPageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Skeleton className="w-44 h-9 mb-2" />
          <Skeleton className="w-64 h-5" />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Skeleton className="w-16 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <div className="flex-1">
              <Skeleton className="w-12 h-4 mb-1" />
              <Skeleton className="w-full h-11 rounded-md" />
            </div>
            <Skeleton className="w-28 h-10 rounded-md" />
          </div>
        </div>

        {/* Enrollments Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Skeleton className="w-40 h-5 mb-2" />
                    <Skeleton className="w-56 h-4 mb-1" />
                    <Skeleton className="w-48 h-4" />
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Skeleton className="w-24 h-6 rounded-full" />
                    <Skeleton className="w-20 h-5 ml-2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
