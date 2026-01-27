import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkAdmins() {
  const res = await pool.query('SELECT email, role, name FROM users WHERE role = $1 LIMIT 5', ['admin']);
  console.log('Admin users:', JSON.stringify(res.rows, null, 2));
  await pool.end();
}

checkAdmins().catch(console.error);
