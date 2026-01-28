import { db } from './lib/db/drizzle';

async function checkAdmin() {
  try {
    const users = await db.execute(`
      SELECT id, email, role, created_at
      FROM users
      WHERE role = 'admin'
      OR email LIKE '%admin%'
      LIMIT 5
    `);

    console.log('Result:', users);

    if (users && users.length > 0) {
      console.log('Admin users found:', users);
    } else {
      console.log('No admin users found. Checking for any users...');
      const allUsers = await db.execute(`SELECT id, email, role FROM users LIMIT 5`);
      console.log('All users result:', allUsers);
    }
  } catch (error) {
    console.error('Error checking admin:', error);
  }

  process.exit(0);
}

checkAdmin();
