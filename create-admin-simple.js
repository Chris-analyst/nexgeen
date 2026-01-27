const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/nexgeen'
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Check if admin exists
    const checkResult = await client.query(
      "SELECT * FROM users WHERE email = $1",
      ['admin@test.com']
    );

    if (checkResult.rows.length > 0) {
      console.log('✓ Admin user already exists');
      console.log('  Email:', checkResult.rows[0].email);
      console.log('  Role:', checkResult.rows[0].role);
      console.log('  Password: (unknown - set previously)');
    } else {
      // Create admin user
      const hashedPassword = await bcrypt.hash('password123', 10);

      const insertResult = await client.query(
        `INSERT INTO users (id, email, name, "passwordHash", role, "emailVerified", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
         RETURNING id, email, name, role`,
        ['admin@test.com', 'Admin User', hashedPassword, 'admin', true]
      );

      console.log('✓ Admin user created successfully');
      console.log('  Email:', insertResult.rows[0].email);
      console.log('  Name:', insertResult.rows[0].name);
      console.log('  Role:', insertResult.rows[0].role);
      console.log('\n  Login credentials:');
      console.log('    Email: admin@test.com');
      console.log('    Password: password123');
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
    console.log('\nDatabase connection closed');
  }
}

createAdmin();
