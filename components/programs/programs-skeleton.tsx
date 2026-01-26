export function ProgramsSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header Skeleton */}
        <div className="text-center mb-16">
          <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded-lg mx-auto max-w-md mb-4 animate-pulse" />
          <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-lg mx-auto max-w-2xl animate-pulse" />
        </div>

        {/* Programs Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
              {/* Thumbnail Skeleton */}
              <div className="h-48 bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-700 dark:to-gray-600 animate-pulse" />

              {/* Content Skeleton */}
              <div className="p-6">
                {/* Title Skeleton */}
                <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded-lg mb-2 animate-pulse" />

                {/* Description Skeleton */}
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-lg mb-2 animate-pulse" />
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-lg mb-4 w-3/4 animate-pulse" />

                {/* What's Included Skeleton */}
                <div className="space-y-2 mb-4">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-lg w-full animate-pulse" />
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-lg w-5/6 animate-pulse" />
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-lg w-4/6 animate-pulse" />
                </div>

                {/* Price Skeleton */}
                <div className="mb-4">
                  <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded-lg w-24 animate-pulse" />
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-lg w-48 mt-2 animate-pulse" />
                </div>

                {/* Button Skeleton */}
                <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded-lg animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
