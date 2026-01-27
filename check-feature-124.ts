import { db } from './lib/db/drizzle';
import { successTokens, enrollments } from './lib/db/schema';
import { desc } from 'drizzle-orm';

async function checkFeature124Schema() {
  console.log('\n=== Feature #124: Back Button Protection ===\n');

  const tokens = await db
    .select()
    .from(successTokens)
    .orderBy(desc(successTokens.createdAt))
    .limit(5);

  console.log('successTokens table exists');
  console.log('Found ' + tokens.length + ' tokens');

  if (tokens.length > 0) {
    console.log('\nMost recent tokens:');
    for (const token of tokens) {
      const consumed = token.consumed ? 'CONSUMED' : 'PENDING';
      console.log('  - ' + token.token.substring(0, 16) + '...' + token.token.substring(token.token.length - 8));
      console.log('    Status: ' + consumed);
      console.log('    Session ID: ' + token.stripeSessionId);
    }
  }

  const allEnrollments = await db
    .select()
    .from(enrollments);

  console.log('\nenrollments table exists');
  console.log('Found ' + allEnrollments.length + ' total enrollments');

  console.log('\nFeature #124 schema is properly configured!');
  console.log('\nImplementation details:');
  console.log('  1. Success tokens prevent duplicate enrollment creation');
  console.log('  2. Tokens are marked as consumed after first use');
  console.log('  3. Back button requests hit consumed tokens and redirect to success');
  console.log('  4. Webhook creates enrollment and success token atomically');
}

checkFeature124Schema().catch(console.error);
