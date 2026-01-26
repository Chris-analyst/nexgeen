import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testPhoneMasking() {
  // Test different phone formats with Nancy F
  const candidateId = 'f56b2c41-a355-4cbf-966e-0c97363200d4'; // Nancy F's user ID

  // Test various phone formats
  const testPhones = [
    '+1 (555) 987-6543',  // US format with country code
    '555-123-4567',       // Simple format
    '(555) 123-4567',     // Parentheses format
    '+44 20 1234 5678',   // UK format
  ];

  for (const phone of testPhones) {
    try {
      await db
        .update(candidateProfiles)
        .set({ phone })
        .where(eq(candidateProfiles.userId, candidateId));

      console.log(`✅ Updated phone to: ${phone}`);

      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 500));

      // Test the API
      const baseUrl = 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/candidates/${candidateId}`);
      const data = await response.json();

      console.log(`   Masked result: ${data.phone}`);

      // Verify the mask
      if (data.phone && data.phone.match(/^\*\*\*-\*\*\*-\d{4}$/)) {
        console.log(`   ✅ Mask is correct`);
      } else {
        console.log(`   ❌ Mask is incorrect`);
      }
    } catch (error) {
      console.error(`❌ Error testing phone ${phone}:`, error);
    }
  }

  // Clean up - remove phone
  await db
    .update(candidateProfiles)
    .set({ phone: null })
    .where(eq(candidateProfiles.userId, candidateId));

  console.log('\n✅ Test complete - phone removed');

  process.exit(0);
}

testPhoneMasking();
