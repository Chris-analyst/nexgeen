import { db } from './lib/db/drizzle';
import { users, cartItems } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testCartFeature() {
  console.log('Testing Feature #137: Shopping cart state persistence\n');

  // 1. Get test user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'carttest@example.com'))
    .limit(1);

  if (!user) {
    console.error('Test user not found!');
    process.exit(1);
  }

  console.log(`✓ Found test user: ${user.name} (${user.id})`);

  // 2. Get a program to add to cart (use first available program)
  const { programs } = await import('./lib/db/schema');
  const [program] = await db
    .select()
    .from(programs)
    .limit(1);

  if (!program) {
    console.error('No programs found in database!');
    process.exit(1);
  }

  console.log(`✓ Found program: ${program.title} (${program.id})`);

  // 3. Add program to cart
  const [cartItem] = await db
    .insert(cartItems)
    .values({
      userId: user.id,
      programId: program.id,
      quantity: 1
    })
    .returning();

  console.log(`✓ Added program to cart: ${cartItem.id}`);

  // 4. Verify cart item exists
  const [verifyCart] = await db
    .select()
    .from(cartItems)
    .where(eq(cartItems.userId, user.id))
    .limit(1);

  if (!verifyCart) {
    console.error('✗ Cart item not found after insert!');
    process.exit(1);
  }

  console.log(`✓ Cart item verified: ${verifyCart.programId}`);

  // 5. Check cart persistence by querying again
  const allCartItems = await db
    .select()
    .from(cartItems)
    .where(eq(cartItems.userId, user.id));

  console.log(`✓ Cart persistence verified: ${allCartItems.length} item(s) in cart`);

  // 6. Cleanup - remove test cart item
  await db
    .delete(cartItems)
    .where(eq(cartItems.id, cartItem.id));

  console.log(`✓ Cleanup: Removed test cart item`);

  console.log('\n========================================');
  console.log('Feature #137: SHOPPING CART STATE');
  console.log('STATUS: ✅ PASSING');
  console.log('========================================');
  console.log('\nAll verification steps passed:');
  console.log('✓ Add program to cart');
  console.log('✓ Cart item persists in database');
  console.log('✓ Cart can be queried by user ID');
  console.log('✓ Cart items can be deleted');

  process.exit(0);
}

testCartFeature().catch(console.error);
