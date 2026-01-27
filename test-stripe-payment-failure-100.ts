import { config } from 'dotenv';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import schema from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

config();

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function main() {
  console.log('Setting up test data for Feature #100...\n');

  // Check if test user exists
  const [existingUser] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, 'feature100@example.com'))
    .limit(1);

  if (existingUser) {
    console.log('✅ Test user already exists:', existingUser.email);
    console.log('   User ID:', existingUser.id);
    console.log('   Name:', existingUser.name);
  } else {
    console.log('Creating test user...');
    const [newUser] = await db
      .insert(schema.users)
      .values({
        email: 'feature100@example.com',
        name: 'Feature 100 Test User',
        password: 'test123456',
        role: 'student',
      })
      .returning();
    console.log('✅ Test user created:', newUser.email);
    console.log('   User ID:', newUser.id);
    console.log('   Password: test123456');
  }

  // Check available programs
  console.log('\nAvailable programs:');
  const allPrograms = await db
    .select()
    .from(schema.programs)
    .limit(5);

  allPrograms.forEach((program, index) => {
    console.log(`   ${index + 1}. ${program.title}`);
    console.log(`      ID: ${program.id}`);
    console.log(`      Price: ${program.price}`);
    if (program.stripePriceId) {
      console.log(`      Stripe Price ID: ${program.stripePriceId}`);
    }
  });

  console.log('\n✅ Test data setup complete!');
  console.log('\n==============================================');
  console.log('TESTING INSTRUCTIONS FOR FEATURE #100');
  console.log('==============================================');
  console.log('\n1. Login with:');
  console.log('   Email: feature100@example.com');
  console.log('   Password: test123456');
  console.log('\n2. Navigate to /programs');
  console.log('\n3. Click "Enroll" on any program');
  console.log('\n4. In Stripe Checkout test mode:');
  console.log('   - Use card number: 4000 0000 0000 0002');
  console.log('   - This is Stripe\'s DECLINED test card');
  console.log('   - Expiry: Any future date');
  console.log('   - CVC: Any 3 digits');
  console.log('\n5. Click "Pay" and verify:');
  console.log('   ✅ Payment is declined');
  console.log('   ✅ Redirected back to app (cancel page)');
  console.log('   ✅ "Payment Cancelled" message displayed');
  console.log('   ✅ "Try Again" button available');
  console.log('\n6. Click "Try Again" and use valid card:');
  console.log('   - Use card number: 4242 4242 4242 4242');
  console.log('   - This is Stripe\'s SUCCESS test card');
  console.log('   - Expiry: Any future date');
  console.log('   - CVC: Any 3 digits');
  console.log('\n7. Click "Pay" and verify:');
  console.log('   ✅ Payment succeeds');
  console.log('   ✅ Redirected to success page');
  console.log('   ✅ Enrollment created');
}

main().catch(console.error);
