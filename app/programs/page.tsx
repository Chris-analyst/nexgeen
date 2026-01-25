import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';
import { ProgramsList } from '@/components/programs/programs-list';

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const user = await getUser();
  const programList = await db.select().from(programs).where(eq(programs.isPublished, true));

  // Get Stripe prices for each program
  const programsWithPrices = await Promise.all(
    programList.map(async (program) => {
      // For now, we'll use the hardcoded price ID from our seed script
      // In production, you'd store the price ID in the database
      return {
        ...program,
        priceId: 'price_1StViuPJEvpHpmA9bbqrkrJ3', // From seed script
      };
    })
  );

  return (
    <ProgramsList
      programs={programsWithPrices}
      isAuthenticated={!!user}
      error={searchParams.error}
    />
  );
}
