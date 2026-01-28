import { db } from './lib/db/drizzle';
import { users, programs, candidates } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkExistingData() {
  console.log('Checking for existing data to test Feature #146...\n');

  // Check for existing admin
  const [existingAdmin] = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com')).limit(1);

  if (existingAdmin) {
    console.log('✅ Found existing admin:', existingAdmin.email);
    console.log('   ID:', existingAdmin.id);
  } else {
    console.log('❌ No admin found with admin@nexgeen.com');
  }

  // Check for existing programs
  const existingPrograms = await db.select().from(programs).limit(5);

  console.log('\n✅ Found', existingPrograms.length, 'existing programs:');
  existingPrograms.forEach(p => {
    console.log('   -', p.title, '(ID:', p.id, ', slug:', p.slug + ')');
  });

  // Check for existing candidates
  const existingCandidates = await db.select().from(candidates).limit(5);

  console.log('\n✅ Found', existingCandidates.length, 'existing candidates:');
  existingCandidates.forEach(c => {
    console.log('   -', c.name, '(ID:', c.id + ')');
  });

  if (existingPrograms.length > 0) {
    const program = existingPrograms[0];
    console.log('\n========================================');
    console.log('TESTING WITH EXISTING DATA');
    console.log('========================================');
    console.log('Admin Email:', existingAdmin?.email || 'admin@nexgeen.com');
    console.log('Program to delete:', program.title);
    console.log('Program ID:', program.id);
    console.log('Program URL:', `http://localhost:3000/programs/${program.slug}`);
    if (existingCandidates.length > 0) {
      const candidate = existingCandidates[0];
      console.log('Candidate to delete:', candidate.name);
      console.log('Candidate ID:', candidate.id);
      console.log('Candidate URL:', `http://localhost:3000/candidates/${candidate.id}`);
    }
    console.log('========================================\n');
  }

  process.exit(0);
}

checkExistingData().catch(console.error);
