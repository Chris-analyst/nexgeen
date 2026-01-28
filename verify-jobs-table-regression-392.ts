/**
 * Feature #392 Regression Test: Jobs Table Schema
 *
 * This script verifies that the jobs table still exists in the database
 * and has the correct structure after potential code changes.
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { readFileSync } from 'fs';
import { join } from 'path';

console.log('='.repeat(80));
console.log('FEATURE #392 REGRESSION TEST: Jobs Table Schema');
console.log('='.repeat(80));
console.log('');

// Load environment variables from .env file
function loadEnv() {
  try {
    const envContent = readFileSync(join(process.cwd(), '.env'), 'utf-8');
    const envVars: Record<string, string> = {};

    envContent.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split('=');
      if (key && !key.startsWith('#') && valueParts.length > 0) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    });

    return envVars;
  } catch (error) {
    console.error('Warning: Could not read .env file:', error);
    return {};
  }
}

const env = loadEnv();

// Get database URL from environment
const databaseUrl = env.DATABASE_URL || env.POSTGRES_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!databaseUrl) {
  console.error('❌ ERROR: DATABASE_URL environment variable not set');
  console.error('Available env vars:', Object.keys(env).filter(k => k.includes('DB') || k.includes('POSTGRES')));
  process.exit(1);
}

console.log(`🔗 Database URL: ${databaseUrl.replace(/:[^:@]+@/, ':****@')}`);
console.log('');

// Create connection
const client = postgres(databaseUrl);
const db = drizzle(client, { schema });

async function verifyJobsTable() {
  console.log('Step 1: Verify jobs table exists');
  console.log('-'.repeat(80));

  try {
    // Check if table exists
    const tableCheck = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'jobs'
      )
    `;

    if (tableCheck[0].exists) {
      console.log('✅ jobs table exists');
    } else {
      console.error('❌ jobs table NOT FOUND - REGRESSION DETECTED!');
      return false;
    }
    console.log('');

    // Check table structure
    console.log('Step 2: Verify jobs table structure');
    console.log('-'.repeat(80));

    const columns = await client`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'jobs'
      ORDER BY ordinal_position
    `;

    console.log(`Found ${columns.length} columns in jobs table:`);

    const expectedColumns = {
      id: 'uuid',
      title: 'character varying',
      company: 'character varying',
      location: 'character varying',
      employment_type: 'USER-DEFINED',
      description: 'text',
      requirements: 'text',
      salary_min: 'numeric',
      salary_max: 'numeric',
      application_url: 'character varying',
      application_email: 'character varying',
      status: 'USER-DEFINED',
      created_at: 'timestamp without time zone',
      updated_at: 'timestamp without time zone'
    };

    let allColumnsCorrect = true;

    for (const col of columns) {
      const expected = expectedColumns[col.column_name];
      const actual = col.data_type;

      if (expected) {
        const match = expected === actual ||
                     (expected === 'USER-DEFINED' && actual === 'USER-DEFINED');
        const status = match ? '✅' : '❌';
        console.log(`${status} ${col.column_name}: ${actual}${!match ? ` (expected: ${expected})` : ''}`);

        if (!match) {
          allColumnsCorrect = false;
        }
      } else {
        console.log(`⚠️  ${col.column_name}: ${actual} (unexpected column)`);
      }
    }

    // Check for missing columns
    const actualColumns = columns.map(c => c.column_name);
    for (const [expectedCol, expectedType] of Object.entries(expectedColumns)) {
      if (!actualColumns.includes(expectedCol)) {
        console.error(`❌ ${expectedCol}: MISSING (expected: ${expectedType})`);
        allColumnsCorrect = false;
      }
    }

    console.log('');

    if (!allColumnsCorrect) {
      console.error('❌ Column structure mismatch - REGRESSION DETECTED!');
      return false;
    }

    console.log('✅ All columns have correct structure');
    console.log('');

    // Check job_status enum
    console.log('Step 3: Verify job_status enum');
    console.log('-'.repeat(80));

    const enumCheck = await client`
      SELECT enumlabel
      FROM pg_enum
      WHERE enumtypid = 'job_status'::regtype
      ORDER BY enumsortorder
    `;

    if (enumCheck.length === 0) {
      console.error('❌ job_status enum NOT FOUND - REGRESSION DETECTED!');
      return false;
    }

    const expectedEnumValues = ['active', 'closed', 'expired'];
    const actualEnumValues = enumCheck.map(e => e.enumlabel);

    console.log(`Found ${enumCheck.length} enum values:`);
    let allEnumValuesCorrect = true;

    for (const val of expectedEnumValues) {
      if (actualEnumValues.includes(val)) {
        console.log(`✅ ${val}`);
      } else {
        console.error(`❌ ${val}: MISSING`);
        allEnumValuesCorrect = false;
      }
    }

    console.log('');

    if (!allEnumValuesCorrect) {
      console.error('❌ Enum values incorrect - REGRESSION DETECTED!');
      return false;
    }

    console.log('✅ job_status enum has all expected values');
    console.log('');

    // Check indexes
    console.log('Step 4: Verify indexes');
    console.log('-'.repeat(80));

    const indexes = await client`
      SELECT indexname
      FROM pg_indexes
      WHERE tablename = 'jobs'
      ORDER BY indexname
    `;

    const expectedIndexes = [
      'jobs_pkey',
      'jobs_status_idx',
      'jobs_employment_type_idx',
      'jobs_location_idx',
      'jobs_company_idx'
    ];

    console.log(`Found ${indexes.length} indexes:`);
    let allIndexesCorrect = true;

    for (const idx of expectedIndexes) {
      const exists = indexes.some(i => i.indexname === idx);
      if (exists) {
        console.log(`✅ ${idx}`);
      } else {
        console.error(`❌ ${idx}: MISSING`);
        allIndexesCorrect = false;
      }
    }

    console.log('');

    if (!allIndexesCorrect) {
      console.error('❌ Some indexes missing - REGRESSION DETECTED!');
      return false;
    }

    console.log('✅ All expected indexes exist');
    console.log('');

    // Test CRUD operations
    console.log('Step 5: Test CRUD operations');
    console.log('-'.repeat(80));

    // INSERT
    const testJob = await client`
      INSERT INTO jobs (title, company, location, employment_type, description, requirements, status)
      VALUES (
        'Regression Test Job',
        'Test Company',
        'Test Location',
        'full_time',
        'Test description for regression testing',
        'Test requirements',
        'active'
      )
      RETURNING *
    `;

    console.log(`✅ INSERT: Created test job with ID ${testJob[0].id}`);

    // SELECT
    const selectedJob = await client`
      SELECT * FROM jobs WHERE id = ${testJob[0].id}
    `;

    if (selectedJob.length === 1 && selectedJob[0].title === 'Regression Test Job') {
      console.log(`✅ SELECT: Retrieved test job successfully`);
    } else {
      console.error('❌ SELECT: Failed to retrieve test job');
      return false;
    }

    // DELETE
    await client`
      DELETE FROM jobs WHERE id = ${testJob[0].id}
    `;

    console.log(`✅ DELETE: Cleaned up test job`);
    console.log('');

    console.log('='.repeat(80));
    console.log('REGRESSION TEST RESULT: ✅ PASSING');
    console.log('='.repeat(80));
    console.log('');
    console.log('All verification steps passed. Feature #392 remains intact.');
    console.log('');

    return true;

  } catch (error) {
    console.error('❌ ERROR during verification:', error);
    return false;
  } finally {
    await client.end();
  }
}

// Run verification
verifyJobsTable()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
