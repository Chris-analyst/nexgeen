import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';
import { ProgramsPageClient } from '@/components/programs/programs-page-client';
import type { Metadata } from 'next';

// Force dynamic rendering to prevent stale data after create/delete operations
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Training Programs - NexGeen',
  description: 'Browse our comprehensive training programs and master in-demand tech skills.'
};

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; enrollmentRequired?: string; programId?: string }>;
}) {
  const user = await getUser();
  const programList = await db.select().from(programs).where(eq(programs.isPublished, true));

  // Get Stripe prices for each program and add necessary fields
  const programsWithPrices = await Promise.all(
    programList.map(async (program) => {
      // For now, we'll use the hardcoded price ID from our seed script
      // In production, you'd store the price ID in the database
      return {
        id: program.id,
        title: program.title,
        description: program.description,
        thumbnailUrl: program.thumbnailUrl,
        selfPacedPrice: program.selfPacedPrice,
        instructorLedPrice: program.instructorLedPrice,
        priceId: 'price_1StViuPJEvpHpmA9bbqrkrJ3', // From seed script
        type: program.type,
        isFeatured: program.isFeatured,
        whatsIncluded: program.whatsIncluded,
      };
    })
  );

  // Await searchParams for Next.js 15
  const params = await searchParams;

  return (
    <ProgramsPageClient
      programs={programsWithPrices}
      isAuthenticated={!!user}
      error={params.error}
      enrollmentRequired={params.enrollmentRequired === 'true'}
      requiredProgramId={params.programId}
    />
  );
}
