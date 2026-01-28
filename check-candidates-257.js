const { Client } = require('pg');

async function checkCandidates() {
  const client = new Client({
    connectionString: process.env.POSTGRES_URL || process.env.DATABASE_URL,
  });

  try {
    await client.connect();

    const result = await client.query('SELECT COUNT(*) as count FROM candidates');
    console.log('Total candidates:', result.rows[0].count);

    const skills = await client.query('SELECT DISTINCT skill FROM candidate_skills LIMIT 10');
    console.log('Sample skills:', skills.rows.map(r => r.skill).join(', '));

  } finally {
    await client.end();
  }
}

checkCandidates();
