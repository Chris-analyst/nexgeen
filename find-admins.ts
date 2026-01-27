import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const admins = await db.select({
    id: users.id,
    email: users.email,
    name: users.name,
    role: users.role
  }).from(users).where(eq(users.role, 'admin'));

  console.log('Admins:', JSON.stringify(admins, null, 2));
}

main().catch(console.error);
