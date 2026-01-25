import { db } from '@/lib/db/drizzle';
import { programs, users } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';
import { stripe } from '@/lib/payments/stripe';

/**
 * Seed script to create test programs for Feature #66 testing
 * This creates:
 * 1. A test program in the database
 * 2. A corresponding Stripe product and price
 */

async function seedPrograms() {
  console.log('=== Seeding Test Programs ===\n');

  // 1. Create a test program in database
  console.log('1. Creating test program in database...');
  const [program] = await db
    .insert(programs)
    .values({
      title: 'Full-Stack Web Development',
      description: 'Learn modern web development with Next.js, React, TypeScript, and PostgreSQL. This comprehensive program covers everything from basics to advanced concepts.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=600&fit=crop',
      selfPacedPrice: '299.00',
      instructorLedPrice: '999.00',
      type: 'self_paced',
      isPublished: true,
      isFeatured: true,
      whatsIncluded: [
        '50+ hours of video content',
        'Hands-on projects',
        'Source code access',
        'Certificate of completion',
        'Lifetime access',
        'Community support'
      ],
    })
    .returning();

  console.log(`✅ Program created: ${program.title} (ID: ${program.id})`);
  console.log(`   Self-Paced Price: $${program.selfPacedPrice}`);
  console.log(`   Instructor-Led Price: $${program.instructorLedPrice}`);

  // 2. Create corresponding Stripe product
  console.log('\n2. Creating Stripe product...');
  const stripeProduct = await stripe.products.create({
    name: program.title,
    description: program.description.substring(0, 500), // Stripe limit
    images: [program.thumbnailUrl || ''],
    metadata: {
      programId: program.id,
      type: program.type,
    },
  });

  console.log(`✅ Stripe product created: ${stripeProduct.id}`);

  // 3. Create Stripe price for self-paced version
  console.log('\n3. Creating Stripe price for self-paced...');
  const priceInCents = Math.round(parseFloat(program.selfPacedPrice) * 100);
  const stripePrice = await stripe.prices.create({
    product: stripeProduct.id,
    unit_amount: priceInCents,
    currency: 'usd',
    metadata: {
      programId: program.id,
      pricingType: 'self_paced',
    },
  });

  console.log(`✅ Stripe price created: ${stripePrice.id} ($${program.selfPacedPrice})`);

  // 4. Update program with Stripe price ID
  console.log('\n4. Updating program with Stripe price ID...');
  // Note: We'd need to add a stripePriceId column to programs table for this
  // For now, we'll just log it
  console.log(`   Stripe Price ID: ${stripePrice.id}`);
  console.log('   (Note: Add stripePriceId column to programs table to store this)');

  console.log('\n=== Seeding Complete ===');
  console.log('\nTest Program Details:');
  console.log(`Program ID: ${program.id}`);
  console.log(`Stripe Product ID: ${stripeProduct.id}`);
  console.log(`Stripe Price ID: ${stripePrice.id}`);
  console.log(`\nYou can now test enrollment with this program!`);
}

seedPrograms()
  .then(() => {
    console.log('\n✅ Seed process completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Seed process failed:', error);
    process.exit(1);
  });
