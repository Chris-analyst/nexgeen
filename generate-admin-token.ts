import { SignJWT } from 'jose';
import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function generateToken() {
  const key = new TextEncoder().encode(process.env.AUTH_SECRET);

  // Get admin user
  const [admin] = await db
    .select({
      id: users.id,
      email: users.email,
      role: users.role,
      tokenVersion: users.tokenVersion
    })
    .from(users)
    .where(eq(users.email, 'admin64@test.com'))
    .limit(1);

  if (!admin) {
    console.error('Admin user not found');
    process.exit(1);
  }

  console.log('Admin user:', admin);

  // Create session
  const sessionData = {
    user: {
      id: admin.id,
      role: admin.role,
      tokenVersion: admin.tokenVersion
    },
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  };

  const token = await new SignJWT(sessionData)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7 days')
    .sign(key);

  console.log('\nGenerated JWT Token:');
  console.log(token);
  console.log('\nProgram ID to edit: cb1529c4-24fa-4acc-b884-0f27e0f8d6b8');
}

generateToken().catch(console.error);
