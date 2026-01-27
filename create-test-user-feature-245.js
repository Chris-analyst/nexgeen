const { db } = require('./lib/db/drizzle');
const { users } = require('./lib/db/schema');
const bcrypt = require('bcryptjs');

async function createUser() {
  const email = 'feature245test@example.com';
  const password = await bcrypt.hash('test123456', 10);

  try {
    const user = await db.insert(users).values({
      email,
      password,
      name: 'Feature 245 Test User',
    }).returning();

    console.log('✅ Test user created:', user[0].id);
    console.log('   Email:', email);
    console.log('   Password: test123456');
  } catch (error) {
    console.error('❌ Error creating user:', error);
  }

  process.exit(0);
}

createUser();
