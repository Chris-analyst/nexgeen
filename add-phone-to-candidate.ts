import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function addPhoneToCandidate() {
  // Add phone number to Joyce Miller (we know her ID from previous tests)
  const candidateId = 'e55aa5c6-ecc3-45d2-9454-39f23b1a1180'; // Joyce Miller's user ID
  const phoneNumber = '+1 (555) 123-4567'; // Test phone number

  try {
    await db
      .update(candidateProfiles)
      .set({ phone: phoneNumber })
      .where(eq(candidateProfiles.userId, candidateId));

    console.log('✅ Successfully added phone number to candidate');
    console.log(`   Phone: ${phoneNumber}`);
    console.log(`   Candidate ID: ${candidateId}`);
  } catch (error) {
    console.error('❌ Error adding phone number:', error);
  } finally {
    process.exit(0);
  }
}

addPhoneToCandidate();
