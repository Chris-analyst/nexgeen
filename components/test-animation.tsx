'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

export default function TestAnimation() {
  const [isVisible, setIsVisible] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8">
        <h1 className="text-4xl font-bold text-center text-gray-900 mb-8">
          Framer Motion Test Component
        </h1>

        {/* Test 1: Fade in animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            ✓ Fade In Animation
          </h2>
          <p className="text-gray-600">
            This card fades in and slides up when the component mounts.
          </p>
        </motion.div>

        {/* Test 2: Scale animation */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 260,
            damping: 20,
          }}
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            ✓ Spring Scale Animation
          </h2>
          <p className="text-gray-600">
            This card scales up with a spring animation when the component mounts.
          </p>
        </motion.div>

        {/* Test 3: Hover animation */}
        <motion.div
          whileHover={{ scale: 1.05, rotate: 1 }}
          whileTap={{ scale: 0.95 }}
          className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg p-6 cursor-pointer"
        >
          <h2 className="text-2xl font-semibold text-white mb-2">
            ✓ Interactive Animation
          </h2>
          <p className="text-white/90">
            Hover over this card to see it scale and rotate. Click to see the tap effect.
          </p>
        </motion.div>

        {/* Test 4: Conditional rendering with layout animation */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <button
            onClick={() => setIsVisible(!isVisible)}
            className="mb-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-[#001A33] transition-colors duration-200 ease-in-out"
          >
            {isVisible ? 'Hide' : 'Show'} Animated Box
          </button>

          <motion.div
            initial={false}
            animate={{
              height: isVisible ? 'auto' : 0,
              opacity: isVisible ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-lg p-6 text-white">
              <h3 className="text-xl font-semibold mb-2">
                Layout Animation
              </h3>
              <p>
                This box smoothly expands and collapses using Framer Motion's
                layout animation.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Test 5: Stagger children animation */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.1,
              },
            },
          }}
          className="bg-white rounded-lg shadow-lg p-6"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            ✓ Stagger Animation
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                variants={{
                  hidden: { opacity: 0, scale: 0.5 },
                  visible: { opacity: 1, scale: 1 },
                }}
                className="aspect-square bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white text-2xl font-bold"
              >
                {i}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Test 6: Continuous animation */}
        <motion.div
          animate={{
            x: [0, 100, 0],
            backgroundColor: ['#3B82F6', '#8B5CF6', '#3B82F6'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="h-20 rounded-lg flex items-center justify-center text-white font-semibold shadow-lg"
        >
          Continuous Loop Animation
        </motion.div>
      </div>
    </div>
  );
}
