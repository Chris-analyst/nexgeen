'use client';

import { useCart } from '@/lib/cart/cart-context';
import { checkoutAction } from '@/lib/payments/actions';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useCart();
  const router = useRouter();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutItemIndex, setCheckoutItemIndex] = useState<number | null>(null);

  const handleCheckout = async (programId: string, priceId: string, index: number) => {
    setIsCheckingOut(true);
    setCheckoutItemIndex(index);

    try {
      const formData = new FormData();
      formData.append('programId', programId);
      formData.append('priceId', priceId);

      // checkoutAction redirects to Stripe or error page
      await checkoutAction(formData);

      // If we get here, the redirect failed
      alert('Checkout failed. Please try again.');
      setIsCheckingOut(false);
      setCheckoutItemIndex(null);
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred during checkout. Please try again.');
      setIsCheckingOut(false);
      setCheckoutItemIndex(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Shopping Cart
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            {cart.items.length === 0
              ? 'Your cart is empty'
              : `${cart.items.length} item${cart.items.length > 1 ? 's' : ''} in your cart`}
          </p>
        </div>

        {/* Cart Items */}
        {cart.items.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <svg
              className="mx-auto h-24 w-24 text-gray-400 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-4">
              Your cart is empty
            </p>
            <a
              href="/programs"
              className="inline-block bg-gradient-to-r bg-[#001A33] hover:bg-[#003366] text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200 ease-in-out duration-200"
            >
              Browse Programs
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item, index) => (
                <div
                  key={item.programId}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 flex gap-6"
                >
                  {/* Thumbnail */}
                  {item.thumbnailUrl && (
                    <div className="flex-shrink-0 w-32 h-24 bg-gradient-to-br from-[#001A33] to-[#00E5FF] rounded-lg overflow-hidden">
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-grow">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Price and Actions */}
                  <div className="flex flex-col items-end justify-between">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      ${item.price}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => removeFromCart(item.programId)}
                        className="text-red-600 hover:text-red-700 font-medium text-sm"
                      >
                        Remove
                      </button>
                      <button
                        onClick={() => handleCheckout(item.programId, item.priceId, index)}
                        disabled={isCheckingOut && checkoutItemIndex === index}
                        className="bg-gradient-to-r bg-[#001A33] hover:bg-[#003366] text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors duration-200 ease-in-out duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {isCheckingOut && checkoutItemIndex === index ? (
                          <>
                            <LoadingSpinner size="sm" className="border-white border-t-transparent" />
                            Processing...
                          </>
                        ) : (
                          'Checkout'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sticky top-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Order Summary
                </h2>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span>Subtotal</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ${cart.total.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span>Tax</span>
                    <span className="font-semibold text-gray-900 dark:text-white">$0.00</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                      <span>Total</span>
                      <span>${cart.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    cart.items.forEach((item, index) => {
                      setTimeout(() => {
                        handleCheckout(item.programId, item.priceId, index);
                      }, index * 100);
                    });
                  }}
                  disabled={isCheckingOut}
                  className="w-full bg-gradient-to-r bg-[#001A33] hover:bg-[#003366] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 ease-in-out duration-200 disabled:opacity-50 disabled:cursor-not-allowed mb-2 flex items-center justify-center gap-2"
                >
                  {isCheckingOut ? (
                    <>
                      <LoadingSpinner size="sm" className="border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    'Checkout All'
                  )}
                </button>

                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to clear your cart?')) {
                      clearCart();
                    }
                  }}
                  className="w-full text-red-600 hover:text-red-700 font-medium py-2"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
