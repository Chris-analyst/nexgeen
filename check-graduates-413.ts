import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkGraduates() {
  const graduates = await db.select()
    .from(candidateProfiles)
    .where(eq(candidateProfiles.isGraduate, true))
    .limit(5);

  console.log('GRADUATE CANDIDATES:');
  graduates.forEach(g => {
    console.log(`ID: ${g.id}, isStudent: ${g.isStudent}, isGraduate: ${g.isGraduate}`);
  });

  const students = await db.select()
    .from(candidateProfiles)
    .where(eq(candidateProfiles.isStudent, true))
    .limit(5);

  console.log('\nSTUDENT CANDIDATES (non-graduate):');
  students.filter(s => !s.isGraduate).forEach(s => {
    console.log(`ID: ${s.id}, isStudent: ${s.isStudent}, isGraduate: ${s.isGraduate}`);
  });

  process.exit(0);
}

checkGraduates().catch(console.error);
