'use client';

import Image from 'next/image';
import { Clock, BookOpen } from 'lucide-react';

interface CourseCardProps {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  lessonCount: number;
  programTitle: string;
  programThumbnailUrl: string | null;
  programSelfPacedPrice: string;
  onViewCourse: (id: string) => void;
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
  programTitle,
  programThumbnailUrl,
  programSelfPacedPrice,
  onViewCourse,
}: CourseCardProps) {
  const price = parseFloat(programSelfPacedPrice);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-200 flex flex-col">
      {/* Thumbnail */}
      <div className="relative h-48 bg-gradient-to-br from-[#001A33] to-[#00E5FF]">
        {programThumbnailUrl ? (
          <Image
            src={programThumbnailUrl}
            alt={programTitle}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : null}
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        {/* Program Name */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          {programTitle}
        </p>

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
          {title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2 flex-1">
          {description}
        </p>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
          <div className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            <span>{lessonCount} lessons</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{durationMinutes}m</span>
          </div>
        </div>

        {/* Price */}
        <div className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          ${price}
        </div>

        {/* View Course Button */}
        <button
          onClick={() => onViewCourse(id)}
          className="w-full bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
        >
          View Course
        </button>
      </div>
    </div>
  );
}
