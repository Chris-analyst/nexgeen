import { db } from '../lib/db/drizzle';
import { programs } from '../lib/db/schema';
import { sql, desc } from 'drizzle-orm';

async function checkDiscountData() {
  console.log('Checking discount data in programs...\n');

  try {
    const programList = await db
      .select({
        id: programs.id,
        title: programs.title,
        selfPacedPrice: programs.selfPacedPrice,
        discountPercentage: programs.discountPercentage,
        discountValidUntil: programs.discountValidUntil,
      })
      .from(programs)
      .orderBy(desc(programs.createdAt))
      .limit(5);

    console.log('Recent programs:');
    programList.forEach((p, i) => {
      console.log(`\n${i + 1}. ${p.title}`);
      console.log(`   ID: ${p.id}`);
      console.log(`   Price: $${p.selfPacedPrice}`);
      console.log(`   Discount: ${p.discountPercentage}%`);
      console.log(`   Valid Until: ${p.discountValidUntil || 'Never'}`);
    });
  } catch (error) {
    console.error('Failed to check discount data:', error);
    process.exit(1);
  }
}

checkDiscountData();
