import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { checkoutAction } from '@/lib/payments/actions';
import { getUser } from '@/lib/db/queries';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';

export default async function ProgramsPage() {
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
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Training Programs
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Master in-demand skills with our comprehensive training programs
          </p>
        </div>

        {/* Programs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {programsWithPrices.map((program) => (
            <div
              key={program.id}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
            >
              {/* Thumbnail */}
              {program.thumbnailUrl && (
                <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600">
                  <img
                    src={program.thumbnailUrl}
                    alt={program.title}
                    className="w-full h-full object-cover"
                  />
                  {program.isFeatured && (
                    <div className="absolute top-4 right-4 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-sm font-semibold">
                      Featured
                    </div>
                  )}
                </div>
              )}

              {/* Content */}
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {program.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
                  {program.description}
                </p>

                {/* What's Included */}
                {program.whatsIncluded && program.whatsIncluded.length > 0 && (
                  <ul className="text-sm text-gray-600 dark:text-gray-300 mb-4 space-y-1">
                    {program.whatsIncluded.slice(0, 3).map((item, index) => (
                      <li key={index} className="flex items-center">
                        <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Price */}
                <div className="mb-4">
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">
                    ${program.selfPacedPrice}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    One-time payment • Lifetime access
                  </div>
                </div>

                {/* Purchase Button */}
                {user ? (
                  <form action={checkoutAction}>
                    <input type="hidden" name="programId" value={program.id} />
                    <input type="hidden" name="priceId" value={program.priceId} />
                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                    >
                      Enroll Now
                    </button>
                  </form>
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
          ))}
        </div>

        {/* Empty State */}
        {programsWithPrices.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-gray-600 dark:text-gray-300">
              No programs available at the moment. Check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
