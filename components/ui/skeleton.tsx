import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The width of the skeleton (e.g., 'w-full', 'w-32', '200px')
   */
  width?: string;

  /**
   * The height of the skeleton (e.g., 'h-4', 'h-12', '48px')
   */
  height?: string;

  /**
   * Whether to apply rounded corners
   * @default true
   */
  rounded?: boolean;
}

/**
 * Skeleton component for showing loading placeholders
 *
 * Uses Tailwind's animate-pulse for a smooth loading animation.
 * The pulse animation creates a shimmering effect by animating opacity.
 *
 * @example
 * // Basic usage
 * <Skeleton className="w-32 h-4" />
 *
 * @example
 * // With custom dimensions
 * <Skeleton width="w-full" height="h-12" />
 *
 * @example
 * // As a card placeholder
 * <div className="space-y-3">
 *   <Skeleton className="w-32 h-4" />
 *   <Skeleton className="w-full h-4" />
 *   <Skeleton className="w-2/3 h-4" />
 * </div>
 */
export function Skeleton({
  className,
  width = 'w-full',
  height = 'h-4',
  rounded = true,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-gray-200 dark:bg-gray-700',
        width,
        height,
        rounded && 'rounded',
        className
      )}
      {...props}
    />
  );
}

/**
 * Card skeleton component for card-like content placeholders
 */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-4',
        className
      )}
    >
      {/* Header skeleton */}
      <Skeleton className="w-1/3 h-6" />

      {/* Content skeletons */}
      <Skeleton className="w-full h-4" />
      <Skeleton className="w-5/6 h-4" />
      <Skeleton className="w-4/6 h-4" />

      {/* Footer skeleton */}
      <div className="pt-4">
        <Skeleton className="w-24 h-10" />
      </div>
    </div>
  );
}

/**
 * Table row skeleton component
 */
export function TableRowSkeleton({ cells = 6 }: { cells?: number }) {
  return (
    <tr className="hover:bg-gray-50">
      {Array.from({ length: cells }).map((_, i) => (
        <td key={i} className="px-6 py-4 whitespace-nowrap">
          <Skeleton className="w-full h-4" />
        </td>
      ))}
    </tr>
  );
}

/**
 * Avatar skeleton component
 */
export function AvatarSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <Skeleton
      className={cn('rounded-full', sizeClasses[size])}
      width=""
      height=""
    />
  );
}

/**
 * Text skeleton component for paragraph-like content
 */
export function TextSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn(
            'h-4',
            i === lines - 1 ? 'w-2/3' : 'w-full'
          )}
        />
      ))}
    </div>
  );
}

/**
 * Button skeleton component
 */
export function ButtonSkeleton({ className }: { className?: string }) {
  return (
    <Skeleton
      className={cn('h-10 w-24 rounded-md', className)}
      width=""
      height=""
    />
  );
}

/**
 * Image thumbnail skeleton component
 */
export function ImageSkeleton({
  className,
  aspectRatio = 'video'
}: {
  className?: string;
  aspectRatio?: 'video' | 'square' | 'portrait';
}) {
  const aspectClasses = {
    video: 'aspect-video',
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
  };

  return (
    <Skeleton
      className={cn(aspectClasses[aspectRatio], 'rounded-lg', className)}
      width=""
      height=""
    />
  );
}
