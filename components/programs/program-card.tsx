'use client';

import { useCart } from '@/lib/cart/cart-context';
import { CartItem } from '@/lib/types/cart';
import { useState } from 'react';

interface ProgramCardProps {
  id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  selfPacedPrice: string;
  priceId: string;
  isFeatured: boolean;
  whatsIncluded?: string[];
  isAuthenticated: boolean;
}

export function ProgramCard({
  id,
  title,
  description,
  thumbnailUrl,
  selfPacedPrice,
  priceId,
  isFeatured,
  whatsIncluded,
  isAuthenticated,
}: ProgramCardProps) {
  const { addToCart, removeFromCart, isInCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const inCart = isInCart(id);

  const price = parseFloat(selfPacedPrice);

  const handleAddToCart = () => {
    setIsAdding(true);

    const item: CartItem = {
      programId: id,
      title,
      description,
      thumbnailUrl,
      price,
      priceId,
    };

    addToCart(item);

    setTimeout(() => {
      setIsAdding(false);
    }, 500);
  };

  const handleRemoveFromCart = () => {
    removeFromCart(id);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Thumbnail */}
      {thumbnailUrl && (
        <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600">
          <img src={thumbnailUrl} alt={title} className="w-full h-full object-cover" />
          {isFeatured && (
            <div className="absolute top-4 right-4 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-sm font-semibold">
              Featured
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">{description}</p>

        {/* What's Included */}
        {whatsIncluded && whatsIncluded.length > 0 && (
          <ul className="text-sm text-gray-600 dark:text-gray-300 mb-4 space-y-1">
            {whatsIncluded.slice(0, 3).map((item, index) => (
              <li key={index} className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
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

        {/* Price */}
        <div className="mb-4">
          <div className="text-3xl font-bold text-gray-900 dark:text-white">${price}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">One-time payment • Lifetime access</div>
        </div>

        {/* Action Buttons */}
        {isAuthenticated ? (
          <div className="flex gap-2">
            {!inCart ? (
              <button
                onClick={handleAddToCart}
                disabled={isAdding}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAdding ? 'Adding...' : 'Add to Cart'}
              </button>
            ) : (
              <>
                <button
                  onClick={handleRemoveFromCart}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  Remove
                </button>
                <a
                  href="/cart"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 text-center"
                >
                  View Cart
                </a>
              </>
            )}
          </div>
        ) : (
          <a
            href="/sign-in?redirect=/programs"
            className="block w-full text-center bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            Sign In to Enroll
          </a>
        )}
      </div>
    </div>
  );
}
