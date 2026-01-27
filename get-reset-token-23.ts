import { db } from './lib/db/drizzle';
import { passwordResetTokens, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function getResetToken() {
  const email = 'test@example.com';

  // Get the user
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('User not found');
    return;
  }

  // Get the most recent reset token for this user
  const [resetToken] = await db.select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.userId, user.id))
    .orderBy(passwordResetTokens.createdAt)
    .limit(1);

  if (resetToken) {
    console.log('Email:', email);
    console.log('Token:', resetToken.token);
    console.log('Expires At:', resetToken.expiresAt);
    console.log('\nReset Link:', `http://localhost:3000/auth/reset-password/confirm?token=${resetToken.token}`);
  } else {
    console.log('No reset token found for this user');
  }
}

getResetToken().then(() => process.exit(0));
