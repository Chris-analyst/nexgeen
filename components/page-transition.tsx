'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
}

/**
 * PageTransition component
 *
 * Provides smooth fade-in animations for page transitions (~200ms duration)
 * as specified in the design system.
 *
 * Design System Reference:
 * - Page transitions: Fade-in (200ms)
 * - Animation type: opacity + slight slide for depth perception
 */
export default function PageTransition({ children }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{
        duration: 0.2, // 200ms as specified in design system
        ease: 'easeOut',
      }}
    >
      {children}
    </motion.div>
  );
}
