/**
 * Feature #146 Regression Test Script
 * Deep link to deleted resource
 *
 * This script creates test data for regression testing
 */

import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { randomUUID } from 'crypto';

// Load environment variables
config();

const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;

async function main() {
  console.log('🧪 Creating test data for Feature #146 regression test...\n');

  const sql = postgres(connectionString);
  const db = drizzle(sql, { schema });

  try {
    // Create a test program
    const programId = randomUUID();
    console.log(`Creating test program with ID: ${programId}`);

    await db.insert(schema.programs).values({
      id: programId,
      title: 'Regression Test Program 146',
      slug: 'regression-test-program-146',
      description: 'Test program for Feature #146 regression testing',
      shortDescription: 'Regression test program',
      duration: '4 weeks',
      difficulty: 'beginner',
      price: 299,
      published: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log('✅ Test program created successfully');
    console.log(`Program URL: http://localhost:3000/programs/${programId}\n`);

    // Create a test user with candidate profile
    const userId = randomUUID();
    const email = `regression-test-146-${Date.now()}@example.com`;
    console.log(`Creating test user with ID: ${userId}`);

    await db.insert(schema.users).values({
      id: userId,
      email,
      passwordHash: 'test-hash-not-used',
      name: 'Regression Test Candidate 146',
      role: 'student',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create candidate profile
    console.log('Creating test candidate profile...');
    await db.insert(schema.candidateProfiles).values({
      id: randomUUID(),
      userId,
      headline: 'Test Candidate for Regression',
      location: 'Test City',
      skills: ['Test Skill 1', 'Test Skill 2'],
      experience: 'Test Experience',
      education: 'Test Education',
      resumeUrl: null,
      isVisible: true,
      badgeType: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log('✅ Test candidate created successfully');
    console.log(`Candidate URL: http://localhost:3000/candidates/${userId}\n`);

    console.log('='.repeat(60));
    console.log('TEST DATA READY FOR REGRESSION TESTING');
    console.log('='.repeat(60));
    console.log(`\nProgram ID: ${programId}`);
    console.log(`User ID: ${userId}`);
    console.log(`\nNext steps:`);
    console.log('1. Navigate to program URL to verify it exists');
    console.log('2. Delete the program');
    console.log('3. Try to access program URL again (should show 404)');
    console.log('4. Navigate to candidate URL to verify it exists');
    console.log('5. Delete the user (cascade deletes candidate)');
    console.log('6. Try to access candidate URL again (should show 404)');
    console.log('\n');

  } catch (error) {
    console.error('❌ Error creating test data:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
