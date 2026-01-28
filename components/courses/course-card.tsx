'use client';

import Image from 'next/image';
import { Clock, BookOpen, Users, Star, Heart, ShoppingCart, GraduationCap } from 'lucide-react';
import { useState } from 'react';

interface CourseCardProps {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  lessonCount: number;
  studentCount: number;
  level: string;
  category: string;
  programTitle: string;
  programThumbnailUrl: string | null;
  programSelfPacedPrice: string;
  programDiscountPercentage?: number | null;
  programDiscountValidUntil?: string | null;
  averageRating: string;
  reviewCount: number;
  onViewCourse: (id: string) => void;
  // Feature #361: Lazy loading for images
  index?: number; // Position in grid for priority loading
}

/**
 * CourseCard Component
 *
 * Displays course information in a card format with a "View Course" button.
 * Clicking the button opens a modal instead of navigating to a new page.
 */
export default function CourseCard({
  id,
  title,
  description,
  durationMinutes,
  lessonCount,
  studentCount,
  level,
  category,
  programTitle,
  programThumbnailUrl,
  programSelfPacedPrice,
  programDiscountPercentage,
  programDiscountValidUntil,
  averageRating,
  reviewCount,
  onViewCourse,
  index = 0,
}: CourseCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const price = parseFloat(programSelfPacedPrice);

  // Calculate discounted price if discount is valid
  const hasValidDiscount = programDiscountPercentage &&
    programDiscountPercentage > 0 &&
    (!programDiscountValidUntil || new Date(programDiscountValidUntil) > new Date());

  const originalPrice = price;
  const discountedPrice = hasValidDiscount
    ? price * (1 - programDiscountPercentage / 100)
    : null;

  // Format duration from minutes to "Xh Ym" format
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${mins}m`;
    }
  };

  // Format student count with "k" suffix for large numbers
  const formatStudentCount = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k students`;
    } else if (count === 1) {
      return '1 student';
    } else {
      return `${count} students`;
    }
  };

  // Helper function to get level badge color
  const getLevelBadgeColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'advanced':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Helper function to get category badge color
  const getCategoryBadgeColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'programming':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
      case 'design':
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200';
      case 'cad':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'fea_analysis':
        return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200';
      case 'management':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Render star rating display
  const renderStarRating = () => {
    const rating = parseFloat(averageRating);
    const hasRating = rating > 0 && reviewCount > 0;

    if (!hasRating) {
      return null; // Don't show anything for unrated courses
    }

    // Calculate full stars, half star, and empty stars
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-1 mb-3">
        {/* Full stars */}
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star
            key={`full-${i}`}
            className="w-4 h-4 fill-yellow-400 text-yellow-400"
          />
        ))}

        {/* Half star */}
        {hasHalfStar && (
          <div className="relative">
            <Star className="w-4 h-4 text-gray-300 dark:text-gray-600" />
            <div className="absolute inset-0 overflow-hidden" style={{ width: '50%' }}>
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            </div>
          </div>
        )}

        {/* Empty stars */}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star
            key={`empty-${i}`}
            className="w-4 h-4 text-gray-300 dark:text-gray-600"
          />
        ))}

        {/* Rating number and review count */}
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1">
          {rating.toFixed(1)}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
        </span>
      </div>
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Open modal on Enter or Space key
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onViewCourse(id);
    }
  };

  return (
    <div
      tabIndex={0}
      role="button"
      aria-label={`View course: ${title}`}
      onKeyDown={handleKeyDown}
      onClick={() => onViewCourse(id)}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border-2 border-transparent hover:border-[#00E5FF] focus:border-[#00E5FF] focus:outline-none focus:ring-2 focus:ring-[#00E5FF] focus:ring-offset-2 hover:shadow-xl hover:shadow-[#00E5FF]/20 hover:scale-[1.02] transition-all duration-300 ease-out flex flex-col cursor-pointer"
    >
      {/* Thumbnail - Feature #361: Lazy loading with priority for first few images */}
      <div className="relative h-48 bg-gradient-to-br from-[#001A33] to-[#00E5FF]">
        {programThumbnailUrl ? (
          <Image
            src={programThumbnailUrl}
            alt={programTitle}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading={index < 6 ? 'eager' : 'lazy'} // Feature #361: Load first 6 images eagerly, rest lazy
            priority={index < 4} // Feature #361: Priority for first 4 images (above fold)
          />
        ) : null}
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        {/* Program Name */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          {programTitle}
        </p>

        {/* Level and Category Badges */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getLevelBadgeColor(level)}`}>
            {level.charAt(0).toUpperCase() + level.slice(1)}
          </span>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getCategoryBadgeColor(category)}`}>
            {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
          {title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2 flex-1">
          {description}
        </p>

        {/* Star Rating */}
        {renderStarRating()}

        {/* Stats - Student count hidden for now */}
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
          <div className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            <span>{lessonCount} lessons</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{formatDuration(durationMinutes)}</span>
          </div>
        </div>

        {/* Price */}
        <div className="mb-4">
          {hasValidDiscount && discountedPrice !== null ? (
            <div className="flex items-baseline gap-2">
              <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                ${originalPrice.toFixed(2)}
              </span>
              <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                ${discountedPrice.toFixed(2)}
              </span>
              <span className="text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 px-2 py-1 rounded">
                Save {programDiscountPercentage}%
              </span>
            </div>
          ) : (
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              ${price.toFixed(2)}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {/* More Details Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewCourse(id);
            }}
            className="flex-1 bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90 font-semibold py-2.5 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-sm"
          >
            More Details
          </button>

          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsWishlisted(!isWishlisted);
              // TODO: Implement wishlist functionality
              console.log('Toggle wishlist:', id, !isWishlisted);
            }}
            className={`px-4 py-2.5 rounded-lg transition-colors duration-200 flex items-center justify-center font-semibold ${
              isWishlisted
                ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
