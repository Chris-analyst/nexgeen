'use client';

import { useCart } from '@/lib/cart/cart-context';
import { CartItem } from '@/lib/types/cart';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { motion, AnimatePresence } from 'framer-motion';

interface ProgramCardProps {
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
  programType: 'self_paced' | 'instructor_led';
  isAuthenticated: boolean;
}

export function ProgramCard({
  id,
  title,
  description,
  thumbnailUrl,
  selfPacedPrice,
  instructorLedPrice,
  priceId,
  type,
  isFeatured,
  whatsIncluded,
  programType,
  isAuthenticated,
}: ProgramCardProps) {
  const router = useRouter();
  const { addToCart, removeFromCart, isInCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const navigationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inCart = isInCart(id);

  // Determine price based on program type toggle
  const price = programType === 'self_paced'
    ? parseFloat(selfPacedPrice)
    : parseFloat(instructorLedPrice);

  // Format price for display
  const formattedPrice = price === 0 ? 'Free' : `$${price % 1 === 0 ? price.toFixed(0) : price.toFixed(2)}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    // Prevent action if navigation is in progress
    if (isNavigating) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    setIsAdding(true);

    const item: CartItem = {
      programId: id,
      title,
      description,
      thumbnailUrl: thumbnailUrl || undefined,
      price,
      priceId,
      programType,
    };

    addToCart(item);

    setTimeout(() => {
      setIsAdding(false);
    }, 500);
  };

  const handleRemoveFromCart = (e: React.MouseEvent) => {
    // Prevent action if navigation is in progress
    if (isNavigating) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    setIsRemoving(true);
    removeFromCart(id);

    setTimeout(() => {
      setIsRemoving(false);
    }, 500);
  };

  const handleCardClick = () => {
    // Prevent rapid navigation clicks
    if (isNavigating) {
      return;
    }

    setIsNavigating(true);

    // Clear any existing timeout
    if (navigationTimeoutRef.current) {
      clearTimeout(navigationTimeoutRef.current);
    }

    // Navigate to program detail page with programType parameter
    // Feature #369: Pass selected format to details page so pricing is consistent
    router.push(`/programs/${id}?type=${programType}`);

    // Reset navigation state after 2 seconds (safe timeout for navigation to complete)
    navigationTimeoutRef.current = setTimeout(() => {
      setIsNavigating(false);
    }, 2000);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (navigationTimeoutRef.current) {
        clearTimeout(navigationTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      onClick={handleCardClick}
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200 cursor-pointer ${isNavigating ? 'pointer-events-none opacity-70' : ''}`}
    >
      {/* Thumbnail or Placeholder */}
      <div className="relative h-48 bg-gradient-to-br from-[#001A33] to-[#00E5FF] overflow-hidden">
        {thumbnailUrl ? (
          <Image
            src={thumbnailUrl}
            alt={title}
            width={400}
            height={225}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            style={{ aspectRatio: '16/9' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-20 h-20 text-white opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {isFeatured && (
          <div className="absolute top-4 right-4 bg-[#F8FF00] text-[#001A33] px-3 py-1 rounded-full text-sm font-semibold">
            Featured
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Format Indicator Badge */}
        <motion.div
          key={`format-badge-${programType}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="mb-3"
        >
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
            programType === 'self_paced'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'bg-purple-50 text-purple-700 border border-purple-200'
          }`}>
            {programType === 'self_paced' ? (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Self-Paced
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Instructor-Led
              </>
            )}
          </div>
        </motion.div>

        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">{description}</p>

        {/* What's Included */}
        {whatsIncluded && whatsIncluded.length > 0 && (
          <ul className="text-sm text-gray-600 dark:text-gray-300 mb-4 space-y-1">
            {whatsIncluded.slice(0, 3).map((item, index) => (
              <li key={index} className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        )}

        {/* Price with Animation */}
        <div className="mb-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={`price-${programType}`}
              initial={{ opacity: 0, scale: 0.8, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{
                duration: 0.3,
                ease: [0.4, 0, 0.2, 1]
              }}
            >
              <motion.div
                className="text-3xl font-bold text-gray-900 dark:text-white inline-block"
                animate={{
                  textShadow: [
                    '0 0 0px rgba(0, 229, 255, 0)',
                    '0 0 20px rgba(0, 229, 255, 0.5)',
                    '0 0 0px rgba(0, 229, 255, 0)'
                  ]
                }}
                transition={{
                  duration: 0.6,
                  ease: 'easeOut'
                }}
              >
                {formattedPrice}
              </motion.div>
            </motion.div>
          </AnimatePresence>
          <motion.div
            key={`subtitle-${programType}`}
            className="text-sm text-gray-500 dark:text-gray-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, delay: 0.1 }}
          >
            {programType === 'self_paced' ? 'One-time payment • Lifetime access' : 'Instructor-led • Live sessions included'}
          </motion.div>
        </div>

        {/* Action Buttons */}
        {isAuthenticated ? (
          <div className="flex gap-2">
            {!inCart ? (
              <button
                onClick={handleAddToCart}
                disabled={isAdding || isNavigating}
                className="flex-1 bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90 font-semibold py-3 px-6 rounded-md transition-colors duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isAdding ? (
                  <>
                    <LoadingSpinner size="sm" className="border-white border-t-transparent" />
                    Processing...
                  </>
                ) : (
                  'Add to Cart'
                )}
              </button>
            ) : (
              <>
                <button
                  onClick={handleRemoveFromCart}
                  disabled={isNavigating || isRemoving}
                  className="flex-1 border-2 border-[#001A33] text-[#001A33] hover:bg-[#001A33] hover:text-[#F8FF00] font-semibold py-3 px-6 rounded-md transition-colors duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isRemoving ? (
                    <>
                      <LoadingSpinner size="sm" className="border-[#001A33] border-t-transparent" />
                      Removing...
                    </>
                  ) : (
                    'Remove'
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = '/cart';
                  }}
                  className="flex-1 bg-[#00E5FF] text-[#001A33] hover:bg-[#00E5FF]/90 font-semibold py-3 px-6 rounded-md transition-colors duration-200 ease-in-out"
                >
                  View Cart
                </button>
              </>
            )}
          </div>
        ) : (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              window.location.href = '/sign-in?redirect=/programs';
            }}
            className="block w-full text-center bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-md transition-colors duration-200 ease-in-out"
          >
            Sign In to Enroll
          </button>
        )}
      </div>
    </div>
  );
}
