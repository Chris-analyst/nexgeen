import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function addDiscounts() {
  console.log('Adding discounts to programs for Feature #349 testing...');

  try {
    // Fetch all programs
    const allPrograms = await db.select({
      id: programs.id,
      title: programs.title,
      selfPacedPrice: programs.selfPacedPrice,
    }).from(programs).limit(5);

    console.log(`Found ${allPrograms.length} programs`);

    if (allPrograms.length === 0) {
      console.log('❌ No programs found in database');
      process.exit(1);
    }

    // Add 50% discount to first program (expires in 30 days)
    if (allPrograms[0]) {
      await db.update(programs)
        .set({
          discountPercentage: 50,
          discountValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(),
        })
        .where(eq(programs.id, allPrograms[0].id));

      const price = Number(allPrograms[0].selfPacedPrice);
      const discountedPrice = price * 0.5;
      console.log(`✅ Added 50% discount to "${allPrograms[0].title}"`);
      console.log(`   Original: $${price} → Discounted: $${discountedPrice.toFixed(2)}`);
    }

    // Add 25% discount to second program (expires in 15 days)
    if (allPrograms[1]) {
      await db.update(programs)
        .set({
          discountPercentage: 25,
          discountValidUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(),
        })
        .where(eq(programs.id, allPrograms[1].id));

      const price = Number(allPrograms[1].selfPacedPrice);
      const discountedPrice = price * 0.75;
      console.log(`✅ Added 25% discount to "${allPrograms[1].title}"`);
      console.log(`   Original: $${price} → Discounted: $${discountedPrice.toFixed(2)}`);
    }

    // Add expired discount to third program (should not show as discount)
    if (allPrograms[2]) {
      await db.update(programs)
        .set({
          discountPercentage: 30,
          discountValidUntil: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago (expired)
          updatedAt: new Date(),
        })
        .where(eq(programs.id, allPrograms[2].id));

      console.log(`✅ Added expired 30% discount to "${allPrograms[2].title}" (for testing expiry logic)`);
    }

    console.log('\n✨ Discounts added successfully!');
    console.log('\nExpected behavior:');
    console.log('- Program 1: Should show original price with strikethrough + 50% off badge');
    console.log('- Program 2: Should show original price with strikethrough + 25% off badge');
    console.log('- Program 3: Should NOT show discount (expired)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding discounts:', error);
    process.exit(1);
  }
}

addDiscounts();
