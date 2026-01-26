import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function checkUsers(email: string): Promise<number> {
  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  return foundUsers.length;
}

// Allow running from command line
if (require.main === module) {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: tsx check-feature-194-users.ts <email>');
    process.exit(1);
  }

  checkUsers(email)
    .then(count => {
      console.log(`Found ${count} user(s) with email: ${email}`);
      process.exit(0);
    })
    .catch(error => {
      console.error('Error:', error);
      process.exit(1);
    });
}
