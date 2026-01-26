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
