'use client';

import { useEffect, useState, useRef } from 'react';
import { X, Clock, BookOpen, PlayCircle, Award, Globe, ChevronDown, ChevronRight, FileText, Video, HelpCircle, Users, Star, AlertCircle, Heart, Calendar, ShoppingCart } from 'lucide-react';

interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl: string | null;
  durationMinutes: number;
  orderIndex: number;
  resources: Array<{ name: string; url: string }> | null;
}

// Feature #319: Module interface
interface Module {
  id: string;
  title: string;
  description: string | null;
  orderIndex: number;
  lessons: Lesson[];
}

// Feature #341: Related course interface
interface RelatedCourse {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  level: string;
  category: string;
  programId: string;
  programTitle: string;
  programThumbnailUrl: string | null;
  programSelfPacedPrice: string;
  lessonCount: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  level: string;
  category: string;
  language: string;
  hasCertificate: boolean;
  learningOutcomes: string[] | null; // Feature #321: Learning outcomes
  programId: string;
  programTitle: string;
  programDescription: string;
  programThumbnailUrl: string | null;
  programInstructorAvatarUrl: string | null; // Feature #318: Instructor avatar
  programSelfPacedPrice: string;
  programInstructorLedPrice: string;
  programType: string;
  programWhatsIncluded: string[] | null;
  // Feature #315: Discount fields
  programDiscountPercentage: number;
  programDiscountValidUntil: string | null;
  // Feature #336: Rating fields
  averageRating: number;
  reviewCount: number;
  lessonCount: number;
  // Feature #400: Individual course price
  price: string;
  // Feature #319: Modules and unassigned lessons
  modules: Module[];
  lessons: Lesson[]; // Unassigned lessons not in any module
  // Feature #335: Enrollment count (social proof)
  enrollmentCount: number;
  // Feature #338: Course prerequisites (if any)
  prerequisites: Array<{ courseId: string } | { requirement: string }> | null;
  // Feature #339: Last updated date
  updatedAt: string | null;
}

interface CourseModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onCourseClick?: (courseId: string) => void; // Feature #341: Callback for clicking related courses
}

/**
 * CourseModal Component
 *
 * Displays detailed course information in a centered modal overlay.
 * Features:
 * - Centered overlay with semi-transparent backdrop
 * - 600px width, 80% viewport height max
 * - White background with rounded corners
 * - Smooth fade-in and scale-up animation
 * - Responsive design for mobile
 */
export default function CourseModal({ course, isOpen, onClose, onCourseClick }: CourseModalProps) {
  // Feature #319: State for expanded modules
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  // Feature #332: State for close animation
  const [isClosing, setIsClosing] = useState(false);
  // Feature #337: State for wishlist (saved courses)
  const [isSaved, setIsSaved] = useState(false);
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(false);
  // Feature #341: State for related courses
  const [relatedCourses, setRelatedCourses] = useState<RelatedCourse[]>([]);
  const [isLoadingRelated, setIsLoadingRelated] = useState(false);
  // Feature #398: State for course purchase
  const [isPurchasingCourse, setIsPurchasingCourse] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [showSavingsNotification, setShowSavingsNotification] = useState(false);

  // Feature #340: Refs for focus management
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  // Feature #320: Helper function to determine lesson content type
  const getLessonType = (lesson: Lesson): 'video' | 'quiz' | 'assignment' | 'text' => {
    // If lesson has a video URL, it's a video lesson
    if (lesson.videoUrl) {
      return 'video';
    }
    // If lesson title contains keywords, use those
    const title = lesson.title.toLowerCase();
    if (title.includes('quiz') || title.includes('test') || title.includes('assessment')) {
      return 'quiz';
    }
    if (title.includes('assignment') || title.includes('project') || title.includes('exercise')) {
      return 'assignment';
    }
    // Default to text/content
    return 'text';
  };

  // Feature #320: Get icon for lesson type
  const getLessonIcon = (lesson: Lesson) => {
    const type = getLessonType(lesson);
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5 text-blue-500 flex-shrink-0" />;
      case 'quiz':
        return <HelpCircle className="w-5 h-5 text-purple-500 flex-shrink-0" />;
      case 'assignment':
        return <FileText className="w-5 h-5 text-orange-500 flex-shrink-0" />;
      default:
        return <PlayCircle className="w-5 h-5 text-gray-400 flex-shrink-0" />;
    }
  };

  // Feature #339: Format date helper function
  const formatDate = (dateString: string | null): string | null => {
    if (!dateString) return null;
    const date = new Date(dateString);
    // Format: "Jan 2026" or "Jan 15, 2026"
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const day = date.getDate();
    return `${month} ${day}, ${year}`;
  };

  // Toggle module expansion
  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  // Feature #332: Handle close with animation
  const handleClose = () => {
    setIsClosing(true);
    // Wait for animation to complete (200ms) before actually closing
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  // Reset closing state when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  // Feature #314: Prevent background scrolling when modal is open
  // and restore scroll position when closed
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY;

      // Prevent background scrolling
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';

      return () => {
        // Restore scrolling and scroll position
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        // Use the saved scrollY value directly, not from body.style.top
        window.scrollTo(0, scrollY);
      };
    }
  }, [isOpen]);

  // Close modal on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isClosing) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, isClosing]);

  // Feature #340: Focus trap - keep Tab key within modal
  useEffect(() => {
    if (!isOpen || !modalRef.current) return;

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const modal = modalRef.current;
      if (!modal) return;

      // Get all focusable elements within the modal
      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      // Check if the active element is outside the modal or if we're at the boundaries
      const activeElement = document.activeElement as HTMLElement;
      const isOutsideModal = !modal.contains(activeElement);

      // If active element is outside modal, bring focus back to first element
      if (isOutsideModal) {
        e.preventDefault();
        firstElement?.focus();
        return;
      }

      // If shift + tab on first element, move to last
      if (e.shiftKey && activeElement === firstElement) {
        e.preventDefault();
        lastElement?.focus();
      }
      // If tab on last element, move to first
      else if (!e.shiftKey && activeElement === lastElement) {
        e.preventDefault();
        firstElement?.focus();
      }
    };

    document.addEventListener('keydown', handleTab);
    return () => document.removeEventListener('keydown', handleTab);
  }, [isOpen]);

  // Feature #340: Focus management - set focus when modal opens
  useEffect(() => {
    if (!isOpen) return;

    // Save the currently focused element
    previouslyFocusedElementRef.current = document.activeElement as HTMLElement;

    // Focus the close button when modal opens (after a short delay for animation)
    setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 100);

    return () => {
      // Restore focus to previously focused element when modal closes
      if (previouslyFocusedElementRef.current) {
        previouslyFocusedElementRef.current.focus();
      }
    };
  }, [isOpen]);

  // Feature #337: Check if course is in wishlist when modal opens
  useEffect(() => {
    if (isOpen && course) {
      checkWishlistStatus();
    }
  }, [isOpen, course]);

  // Feature #341: Fetch related courses when modal opens
  useEffect(() => {
    if (isOpen && course) {
      fetchRelatedCourses();
    }
  }, [isOpen, course]);

  // Feature #337: Check if course is saved to wishlist
  const checkWishlistStatus = async () => {
    try {
      if (!course?.id) return;
      const response = await fetch(`/api/saved-courses?courseId=${course.id}`);
      if (response.ok) {
        const data = await response.json();
        setIsSaved(data.isSaved);
      }
    } catch (error) {
      console.error('Error checking wishlist status:', error);
    }
  };

  // Feature #337: Toggle wishlist status (add/remove)
  const toggleWishlist = async () => {
    if (!course?.id) return;
    setIsLoadingWishlist(true);
    try {
      if (isSaved) {
        // Remove from wishlist
        const response = await fetch(`/api/saved-courses?courseId=${course.id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setIsSaved(false);
        }
      } else {
        // Add to wishlist
        const response = await fetch('/api/saved-courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ courseId: course.id }),
        });
        if (response.ok) {
          setIsSaved(true);
        }
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    } finally {
      setIsLoadingWishlist(false);
    }
  };

  // Feature #341: Fetch related courses
  const fetchRelatedCourses = async () => {
    if (!course?.id) return;
    setIsLoadingRelated(true);
    try {
      const response = await fetch(`/api/courses/${course.id}/related`);
      if (response.ok) {
        const data = await response.json();
        setRelatedCourses(data);
      }
    } catch (error) {
      console.error('Error fetching related courses:', error);
    } finally {
      setIsLoadingRelated(false);
    }
  };

  // Feature #341: Handle clicking a related course
  const handleRelatedCourseClick = (relatedCourseId: string) => {
    handleClose(); // Close current modal
    // Call the parent's onCourseClick callback to open the new course modal
    if (onCourseClick) {
      onCourseClick(relatedCourseId);
    }
  };

  // Feature #398: Handle course purchase
  const handleBuyCourse = async () => {
    if (!course?.id) return;

    setIsPurchasingCourse(true);
    setPurchaseError(null);

    try {
      const response = await fetch(`/api/courses/${course.id}/purchase`, {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok && data.checkoutUrl) {
        // Redirect to Stripe checkout
        window.location.href = data.checkoutUrl;
      } else {
        // Handle error
        if (response.status === 401) {
          setPurchaseError('You must be logged in to purchase a course');
        } else if (response.status === 400 && data.error === 'You are already enrolled in this course') {
          setPurchaseError('You are already enrolled in this course');
        } else if (response.status === 400 && data.error === 'This course is not available for individual purchase') {
          setPurchaseError('This course is not available for individual purchase');
        } else {
          setPurchaseError(data.error || 'Failed to initiate checkout. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error purchasing course:', error);
      setPurchaseError('Failed to connect to payment server. Please try again.');
    } finally {
      setIsPurchasingCourse(false);
    }
  };

  if (!isOpen || !course) return null;

  // Feature #332: Don't render if closing (animation handled in component)
  // But we need to keep rendering during close animation

  // Feature #315: Calculate pricing with discount
  const originalPrice = parseFloat(course.programSelfPacedPrice);
  const discountPercentage = course.programDiscountPercentage || 0;
  const hasDiscount = discountPercentage > 0;
  const isDiscountValid = !course.programDiscountValidUntil ||
                          new Date(course.programDiscountValidUntil) > new Date();

  const discountedPrice = hasDiscount && isDiscountValid
    ? originalPrice * (1 - discountPercentage / 100)
    : originalPrice;

  // Feature #400: Individual course pricing
  const coursePrice = parseFloat(course.price || '0');
  const hasCoursePrice = coursePrice > 0;

  // Feature #400: Calculate savings when buying full program vs individual course
  // Assume program has average 5 courses for savings calculation
  const avgCoursesPerProgram = 5;
  const estimatedProgramCoursePrice = hasCoursePrice ? coursePrice * avgCoursesPerProgram : 0;
  const savingsPercentage = hasCoursePrice && discountedPrice > 0
    ? Math.round((1 - discountedPrice / estimatedProgramCoursePrice) * 100)
    : 0;

  return (
    <>
      {/* Backdrop - semi-transparent black */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 ${
          isClosing
            ? 'animate-out fade-out duration-200 pointer-events-none'
            : 'animate-in fade-in duration-200'
        }`}
        onClick={isClosing ? undefined : handleClose}
        aria-hidden="true"
      />

      {/* Modal Container - centered overlay */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
        {/* Modal Content - white background, rounded corners */}
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`modal-title-${course.id}`}
          aria-describedby={`modal-description-${course.id}`}
          className={`bg-white rounded-lg shadow-2xl w-full max-w-[95vw] sm:max-w-[600px] ${
            isClosing
              ? 'animate-out zoom-out-95 fade-out duration-200 pointer-events-none'
              : 'animate-in zoom-in-95 fade-in duration-200 pointer-events-auto'
          }`}
          style={{
            maxHeight: '80vh',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header - close button */}
          <div className="flex items-start justify-between p-4 sm:p-6 border-b border-gray-200">
            <div className="flex-1 pr-6 sm:pr-8">
              <h2
                id={`modal-title-${course.id}`}
                className="text-xl sm:text-2xl font-bold text-gray-900 mb-2"
              >
                {course.title}
              </h2>

              {/* Feature #314: Course Badges */}
              <div className="flex items-center flex-wrap gap-2 mb-2">
                {/* Level Badge */}
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    course.level === 'beginner'
                      ? 'bg-green-100 text-green-700'
                      : course.level === 'intermediate'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                </span>

                {/* Category Badge */}
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
                  {course.category
                    .split('_')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')}
                </span>

                {/* Feature #322: Duration Badge */}
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-purple-100 text-purple-700">
                  {Math.floor(course.durationMinutes / 60) > 0
                    ? `${Math.floor(course.durationMinutes / 60)}h `
                    : ''}
                  {course.durationMinutes % 60 > 0
                    ? `${course.durationMinutes % 60}m`
                    : ''}
                  {course.durationMinutes === 0 ? '0m' : ''}
                </span>

                {/* Feature #322: Language Badge */}
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-700">
                  {course.language.charAt(0).toUpperCase() + course.language.slice(1)}
                </span>

                {/* Feature #323: Certificate Availability Badge */}
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    course.hasCertificate
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  Certificate: {course.hasCertificate ? 'Yes' : 'No'}
                </span>
              </div>

              <p className="text-sm text-gray-500">
                Part of: {course.programTitle}
              </p>
            </div>
            <button
              ref={closeButtonRef}
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close modal"
              disabled={isClosing}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {/* Feature #334: Course Thumbnail/Preview Image */}
            {course.programThumbnailUrl && (
              <div className="mb-4 sm:mb-6 -mx-4 sm:-mx-6">
                <img
                  src={course.programThumbnailUrl}
                  alt={`${course.title} - Course preview image`}
                  className="w-full h-auto object-cover"
                  style={{ maxHeight: '300px', aspectRatio: '16/9' }}
                />
              </div>
            )}

            {/* Feature #318: Instructor Avatar (circular, 80px, with subtle border) */}
            {course.programInstructorAvatarUrl && (
              <div className="mb-4 sm:mb-6">
                <img
                  src={course.programInstructorAvatarUrl}
                  alt="Instructor"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-gray-200 object-cover"
                />
              </div>
            )}

            {/* Description */}
            <p
              id={`modal-description-${course.id}`}
              className="text-gray-700 mb-6"
            >
              {course.description}
            </p>

            {/* Feature #338: Prerequisites Section */}
            {course.prerequisites && course.prerequisites.length > 0 && (
              <div className="mb-4 sm:mb-6 bg-amber-50 border border-amber-200 rounded-lg p-3 sm:p-4">
                <div className="flex items-start gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                    Prerequisites
                  </h3>
                </div>
                <ul className="space-y-1.5 sm:space-y-2 ml-6 sm:ml-7">
                  {course.prerequisites.map((prereq, index) => {
                    // Check if it's a course reference or text requirement
                    if ('courseId' in prereq) {
                      // This would be a clickable link to another course
                      // For now, display as course ID placeholder
                      return (
                        <li key={index} className="text-xs sm:text-sm text-gray-700">
                          <span className="font-medium">Course:</span> {prereq.courseId}
                        </li>
                      );
                    } else {
                      // Text requirement
                      return (
                        <li key={index} className="text-xs sm:text-sm text-gray-700">
                          {prereq.requirement}
                        </li>
                      );
                    }
                  })}
                </ul>
              </div>
            )}

            {/* Feature #321: What You Will Learn Section */}
            {course.learningOutcomes && course.learningOutcomes.length > 0 && (
              <div className="mb-4 sm:mb-6">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 sm:mb-3">
                  What You Will Learn
                </h3>
                <ul className="space-y-1.5 sm:space-y-2">
                  {course.learningOutcomes.map((outcome, index) => (
                    <li key={index} className="flex items-start text-xs sm:text-sm text-gray-700">
                      {/* Checkmark icon */}
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 text-green-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="flex-1">{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Course Metadata */}
            <div className="space-y-4 mb-6">
              {/* Lesson Count */}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <BookOpen className="w-4 h-4" />
                <span>{course.lessonCount} lessons</span>
              </div>

              {/* Feature #335: Enrollment Count (Social Proof) */}
              {course.enrollmentCount > 0 && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>
                    {course.enrollmentCount.toLocaleString()} student
                    {course.enrollmentCount !== 1 ? 's' : ''} enrolled
                  </span>
                </div>
              )}

              {/* Feature #336: Course Rating */}
              {course.averageRating > 0 && course.reviewCount > 0 && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((starNumber) => (
                      <Star
                        key={starNumber}
                        className={`w-4 h-4 ${
                          starNumber <= Math.round(course.averageRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'fill-gray-200 text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-medium text-gray-900">
                    {course.averageRating.toFixed(1)}
                  </span>
                  <span className="text-gray-500">
                    ({course.reviewCount} {course.reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}

              {/* Feature #339: Last Updated Date */}
              {course.updatedAt && formatDate(course.updatedAt) && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Last updated: {formatDate(course.updatedAt)}</span>
                </div>
              )}
            </div>

            {/* Feature #319: Course Content / Curriculum */}
            <div className="mb-4 sm:mb-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 sm:mb-3">
                Course Content
              </h3>

              {/* Modules with expandable cards */}
              {course.modules && course.modules.length > 0 ? (
                <div className="space-y-3">
                  {course.modules.map((module) => (
                    <div
                      key={module.id}
                      className="border border-gray-200 rounded-lg overflow-hidden"
                    >
                      {/* Module Header (clickable to expand/collapse) */}
                      <button
                        onClick={() => toggleModule(module.id)}
                        className="w-full flex items-center justify-between p-3 sm:p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-2 sm:gap-3 flex-1">
                          <div className="flex-shrink-0">
                            {expandedModules.has(module.id) ? (
                              <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                            ) : (
                              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                            )}
                          </div>
                          <div className="flex-1 text-left">
                            <h4 className="font-semibold text-gray-900 text-xs sm:text-sm">
                              {module.title}
                            </h4>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                      </button>

                      {/* Module Lessons (expandable) */}
                      {expandedModules.has(module.id) && (
                        <div className="p-2 sm:p-3 space-y-2 bg-white">
                          {module.lessons.map((lesson, index) => (
                            <div
                              key={lesson.id}
                              className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                            >
                              <span className="text-xs sm:text-sm font-medium text-gray-500 w-5 sm:w-6">
                                {index + 1}
                              </span>
                              {/* Feature #320: Content type icon based on lesson type */}
                              {getLessonIcon(lesson)}
                              <span className="flex-1 text-gray-900 text-xs sm:text-sm">
                                {lesson.title}
                              </span>
                              <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-500">
                                <Clock className="w-3 h-3" />
                                <span>{lesson.durationMinutes}m</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                /* Fallback: Show unassigned lessons if no modules */
                course.lessons && course.lessons.length > 0 && (
                  <div className="space-y-2">
                    {course.lessons.map((lesson, index) => (
                      <div
                        key={lesson.id}
                        className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <span className="text-xs sm:text-sm font-medium text-gray-500 w-5 sm:w-6">
                          {index + 1}
                        </span>
                        {/* Feature #320: Content type icon based on lesson type */}
                        {getLessonIcon(lesson)}
                        <span className="flex-1 text-gray-900 text-xs sm:text-sm">
                          {lesson.title}
                        </span>
                        <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-500">
                          <Clock className="w-3 h-3" />
                          <span>{lesson.durationMinutes}m</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>

            {/* Feature #341: Related Courses Section */}
            {!isLoadingRelated && relatedCourses.length > 0 && (
              <div className="border-t border-gray-200 pt-4 sm:pt-6 mb-4 sm:mb-6">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                  Related Courses
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:gap-4">
                  {relatedCourses.map((relatedCourse) => (
                    <button
                      key={relatedCourse.id}
                      onClick={() => handleRelatedCourseClick(relatedCourse.id)}
                      className="text-left group"
                    >
                      <div className="flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200">
                        {/* Thumbnail */}
                        {relatedCourse.programThumbnailUrl && (
                          <div className="flex-shrink-0">
                            <img
                              src={relatedCourse.programThumbnailUrl}
                              alt={relatedCourse.title}
                              className="w-20 h-14 sm:w-24 sm:h-16 object-cover rounded"
                            />
                          </div>
                        )}

                        {/* Course Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm sm:text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1 mb-1">
                            {relatedCourse.title}
                          </h4>
                          <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                            {relatedCourse.description}
                          </p>

                          {/* Metadata */}
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                            {/* Level Badge */}
                            <span
                              className={`px-2 py-0.5 rounded-full font-medium ${
                                relatedCourse.level === 'beginner'
                                  ? 'bg-green-100 text-green-700'
                                  : relatedCourse.level === 'intermediate'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {relatedCourse.level.charAt(0).toUpperCase() + relatedCourse.level.slice(1)}
                            </span>

                            {/* Duration */}
                            <span>
                              {Math.floor(relatedCourse.durationMinutes / 60) > 0
                                ? `${Math.floor(relatedCourse.durationMinutes / 60)}h `
                                : ''}
                              {relatedCourse.durationMinutes % 60 > 0
                                ? `${relatedCourse.durationMinutes % 60}m`
                                : ''}
                            </span>

                            {/* Lesson Count */}
                            <span>• {relatedCourse.lessonCount} lessons</span>
                          </div>
                        </div>

                        {/* Chevron Icon */}
                        <div className="flex-shrink-0 flex items-center">
                          <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Program Info */}
            <div className="border-t border-gray-200 pt-4 sm:pt-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                About This Program
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                {course.programDescription}
              </p>

              {/* What's Included */}
              {course.programWhatsIncluded && course.programWhatsIncluded.length > 0 && (
                <div className="mb-3 sm:mb-4">
                  <h4 className="text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    What's Included
                  </h4>
                  <ul className="space-y-1">
                    {course.programWhatsIncluded.map((item, index) => (
                      <li key={index} className="flex items-start text-xs sm:text-sm text-gray-600">
                        <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-green-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Feature #400: Related Courses - "You'll also get access to..." */}
              {!isLoadingRelated && relatedCourses.length > 0 && (
                <div className="mb-3 sm:mb-4 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <Award className="w-4 h-4 text-green-600" />
                    With the full program, you'll also get access to:
                  </h4>
                  <div className="space-y-2">
                    {relatedCourses.slice(0, 3).map((relatedCourse) => (
                      <div
                        key={relatedCourse.id}
                        className="flex items-center gap-2 text-xs text-gray-700"
                      >
                        <svg className="w-3.5 h-3.5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="line-clamp-1">{relatedCourse.title}</span>
                      </div>
                    ))}
                    {relatedCourses.length > 3 && (
                      <div className="text-xs text-gray-500 italic">
                        +{relatedCourses.length - 3} more courses
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Feature #400: Pricing Options - Two Cards */}
              <div className="space-y-3">
                {/* Option 1: Buy This Course (Individual) */}
                {hasCoursePrice && (
                  <div className="border-2 border-blue-200 bg-blue-50 rounded-lg p-3 sm:p-4 relative">
                    {/* "Most Popular" badge - could be added dynamically */}
                    {savingsPercentage > 20 && (
                      <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        BEST VALUE
                      </div>
                    )}

                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">
                          Buy This Course Only
                        </h4>
                        <div className="flex items-baseline gap-2">
                          <div className="text-2xl font-bold text-gray-900">
                            ${coursePrice.toFixed(2)}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-600 text-right">
                        <div>{course.lessonCount} lessons</div>
                        <div>{Math.floor(course.durationMinutes / 60)}h {course.durationMinutes % 60}m</div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600">
                      • Lifetime access to this course<br />
                      • Certificate upon completion<br />
                      • Course resources & materials
                    </div>
                  </div>
                )}

                {/* Option 2: Get Full Program (Bundle) */}
                <div className={`border-2 ${hasCoursePrice && savingsPercentage > 20 ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-gray-50'} rounded-lg p-3 sm:p-4 relative`}>
                  {/* Savings badge */}
                  {hasCoursePrice && savingsPercentage > 0 && (
                    <div className="absolute -top-2 -right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                      Save {savingsPercentage}%
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-1">
                        Get Full Program
                      </h4>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <div className="text-2xl font-bold text-gray-900">
                          ${discountedPrice.toFixed(2)}
                        </div>
                        {hasDiscount && isDiscountValid && (
                          <div className="text-base font-normal text-gray-500 line-through">
                            ${originalPrice.toFixed(2)}
                          </div>
                        )}
                        {hasDiscount && isDiscountValid && (
                          <div className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                            {discountPercentage}% OFF
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-600 text-right">
                      <div>Full program</div>
                      <div>All courses included</div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">
                    {hasCoursePrice && savingsPercentage > 0 ? (
                      <>
                        • All {avgCoursesPerProgram} courses (value ${estimatedProgramCoursePrice.toFixed(2)})<br />
                        • <span className="font-semibold text-green-700">You save ${(parseFloat(estimatedProgramCoursePrice.toFixed(2)) - parseFloat(discountedPrice.toFixed(2))).toFixed(2)}</span><br />
                        • Program certificate<br />
                        • Priority support
                      </>
                    ) : (
                      <>
                        • All courses in this program<br />
                        • Program certificate<br />
                        • Priority support
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer - Action buttons */}
          <div className="border-t border-gray-200 p-4 sm:p-6">
            {/* Feature #398: Purchase error message */}
            {purchaseError && (
              <div className="mb-3 bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{purchaseError}</p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              {/* Primary action - Get Full Program (or Buy Course if course has price) */}
              {hasCoursePrice ? (
                <>
                  <button
                    onClick={handleBuyCourse}
                    disabled={isPurchasingCourse}
                    className={`w-full bg-blue-600 text-white hover:bg-blue-700 font-bold text-base sm:text-lg py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 ${
                      isPurchasingCourse ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <BookOpen className="w-5 h-5" />
                    {isPurchasingCourse ? 'Processing...' : `Buy This Course - $${coursePrice.toFixed(2)}`}
                  </button>

                  <button
                    onClick={() => {
                      window.location.href = `/programs/${course.programId}`;
                    }}
                    className="w-full bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90 font-bold text-base sm:text-lg py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <Award className="w-5 h-5" />
                    Get Full Program - ${discountedPrice.toFixed(2)}
                    {hasCoursePrice && savingsPercentage > 0 && (
                      <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                        Save {savingsPercentage}%
                      </span>
                    )}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    window.location.href = `/programs/${course.programId}`;
                  }}
                  className="w-full bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90 font-bold text-base sm:text-lg py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-colors duration-200"
                >
                  Enroll in Program - ${discountedPrice.toFixed(2)}
                </button>
              )}

              {/* Secondary actions row */}
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Feature #337: Add to Wishlist button */}
                <button
                  onClick={toggleWishlist}
                  disabled={isLoadingWishlist}
                  className={`flex-1 flex items-center justify-center gap-2 font-semibold text-base sm:text-lg py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-200 border-2 ${
                    isSaved
                      ? 'bg-red-50 text-red-600 hover:bg-red-100 border-red-200'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                  } ${isLoadingWishlist ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Heart
                    className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`}
                  />
                  {isSaved ? 'Saved' : 'Wishlist'}
                </button>
              </div>

              {/* Buy Course Button */}
              {hasCoursePrice && (
                <button
                  onClick={async () => {
                    setIsPurchasingCourse(true);
                    setPurchaseError(null);

                    try {
                      // Show savings notification if applicable
                      if (savingsPercentage > 0) {
                        setShowSavingsNotification(true);
                        // Auto-hide notification after 5 seconds
                        setTimeout(() => setShowSavingsNotification(false), 5000);
                      }

                      // TODO: Redirect to Stripe checkout for course
                      console.log('Initiating course purchase for:', course.id);

                      // For now, just show an alert
                      alert(`Course purchase flow coming soon!\n\nYou'll save ${savingsPercentage}% by getting the full program instead.`);
                    } catch (error) {
                      setPurchaseError('Failed to initiate course purchase');
                      console.error('Purchase error:', error);
                    } finally {
                      setIsPurchasingCourse(false);
                    }
                  }}
                  disabled={isPurchasingCourse}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold text-base sm:text-lg py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isPurchasingCourse ? 'Processing...' : `Buy This Course - $${coursePrice}`}
                </button>
              )}

              {/* Savings Notification */}
              {showSavingsNotification && savingsPercentage > 0 && (
                <div className="mt-3 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-yellow-900">
                        💰 Save {savingsPercentage}% with the full program!
                      </p>
                      <p className="text-sm text-yellow-800 mt-1">
                        Get all {course.lessonCount} lessons for ${discountedPrice.toFixed(2)} instead of ${coursePrice}.
                      </p>
                      <button
                        onClick={() => {
                          window.location.href = `/programs/${course.programId}`;
                        }}
                        className="mt-2 text-sm font-semibold text-yellow-900 hover:text-yellow-700 underline"
                      >
                        View Full Program →
                      </button>
                    </div>
                    <button
                      onClick={() => setShowSavingsNotification(false)}
                      className="text-yellow-600 hover:text-yellow-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
