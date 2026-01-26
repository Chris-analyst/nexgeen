import { db } from './lib/db/drizzle';
import { passwordResetTokens } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkTokenConsumed() {
  const token = 'be46d8508f9a9275b30290ceda5eec257c833a413a33dde52ae0a07427e5ab90';

  const [resetToken] = await db.select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.token, token))
    .limit(1);

  if (resetToken) {
    console.log('Token found:', token);
    console.log('Consumed:', resetToken.consumed);
    console.log('Consumed at:', resetToken.consumedAt);

    if (resetToken.consumed && resetToken.consumedAt) {
      console.log('\n✅ SUCCESS: Token was marked as consumed after use!');
      console.log('This prevents reuse of the same reset link.');
    } else {
      console.log('\n❌ FAILURE: Token was not marked as consumed');
    }
  } else {
    console.log('Token not found');
  }

  process.exit(0);
}

checkTokenConsumed().catch(console.error);
