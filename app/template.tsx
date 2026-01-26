import PageTransition from '@/components/page-transition';

/**
 * Root Template
 *
 * Wraps each page with the PageTransition component to provide
 * smooth fade-in animations on navigation.
 *
 * Templates in Next.js App Router:
 * - Re-render on navigation (unlike layouts)
 * - Preserve state and context
 * - Perfect for page transition animations
 */
export default function RootTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageTransition>{children}</PageTransition>;
}
