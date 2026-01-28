import { neon } from '@neondatabase/serverless';

async function checkCandidates() {
  const sql = neon(process.env.DATABASE_URL!);

  const result = await sql`SELECT COUNT(*) as count FROM candidates`;
  console.log('Total candidates:', result[0].count);

  const skills = await sql`SELECT DISTINCT skill FROM candidate_skills LIMIT 10`;
  console.log('Sample skills:', skills.map(s => s.skill).join(', '));
}

checkCandidates();
