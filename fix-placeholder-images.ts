import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function fixPlaceholderImages() {
  console.log('Fixing programs with via.placeholder.com thumbnails...');

  // Find programs with via.placeholder.com thumbnails
  const programsWithBadThumbnails = await db
    .select()
    .from(programs)
    .where(eq(programs.thumbnailUrl, 'https://via.placeholder.com/400x200'));

  console.log(`Found ${programsWithBadThumbnails.length} programs to fix:`);

  for (const program of programsWithBadThumbnails) {
    console.log(`- ${program.title} (ID: ${program.id})`);
    console.log(`  Old thumbnail: ${program.thumbnailUrl}`);

    // Update to use placehold.co instead
    const newThumbnailUrl = 'https://placehold.co/400x200/f59e0b/001A33?text=' + encodeURIComponent(program.title.substring(0, 20));

    await db
      .update(programs)
      .set({ thumbnailUrl: newThumbnailUrl })
      .where(eq(programs.id, program.id));

    console.log(`  New thumbnail: ${newThumbnailUrl}`);
    console.log('');
  }

  console.log('✅ Fixed all programs with via.placeholder.com thumbnails');
  process.exit(0);
}

fixPlaceholderImages().catch(console.error);
