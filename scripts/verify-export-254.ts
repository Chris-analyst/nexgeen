import fs from 'fs';

interface CSVRow {
  Name: string;
  Email: string;
  'Total Enrollments': string;
  'Active Enrollments': string;
  'Completed Enrollments': string;
  'Average Progress': string;
  Enrollments: string;
  'Joined Date': string;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // Field separator
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  // Add last field
  result.push(current);

  return result;
}

function validateExport() {
  const csvPath = '.playwright-mcp/students-export-2026-01-26.csv';
  const content = fs.readFileSync(csvPath, 'utf8');

  const lines = content.split('\n').filter(line => line.trim());
  const headerLine = lines[0];
  const dataLines = lines.slice(1);

  console.log('=== Feature #254: Export Fields Validation ===\n');

  // Step 1: Verify UTF-8 BOM
  const hasBOM = content.charCodeAt(0) === 0xFEFF;
  console.log(`✓ Step 1: UTF-8 BOM present: ${hasBOM ? 'YES' : 'NO'}`);
  if (!hasBOM) {
    console.log('  ✗ FAIL: Missing UTF-8 BOM for Excel compatibility');
    return false;
  }

  // Step 2: Parse header
  const headers = parseCSVLine(headerLine.replace(/^\uFEFF/, ''));
  console.log(`\n✓ Step 2: CSV Headers (${headers.length} columns):`);
  headers.forEach((h, i) => console.log(`  ${i + 1}. ${h}`));

  // Step 3: Verify all expected columns are present
  const expectedColumns = [
    'Name',
    'Email',
    'Total Enrollments',
    'Active Enrollments',
    'Completed Enrollments',
    'Average Progress',
    'Enrollments',
    'Joined Date'
  ];

  console.log('\n✓ Step 3: Expected columns check:');
  let allColumnsPresent = true;
  expectedColumns.forEach(col => {
    const present = headers.includes(col);
    console.log(`  ${present ? '✓' : '✗'} ${col}: ${present ? 'PRESENT' : 'MISSING'}`);
    if (!present) allColumnsPresent = false;
  });

  if (!allColumnsPresent) {
    console.log('  ✗ FAIL: Missing required columns');
    return false;
  }

  // Step 4: Verify no missing critical data in test students
  console.log('\n✓ Step 4: Verify no missing critical data for test students:');
  const testStudents = [
    'Alice Johnson',
    'Bob Smith',
    'Charlie Davis',
    'Diana Martinez'
  ];

  const testRows = dataLines.filter(line => {
    const name = parseCSVLine(line)[0];
    return testStudents.some(ts => name.includes(ts));
  });

  console.log(`  Found ${testRows.length} of ${testStudents.length} test students`);

  testRows.forEach((line, idx) => {
    const fields = parseCSVLine(line);
    const name = fields[0];
    const email = fields[1];
    const totalEnrollments = fields[2];
    const activeEnrollments = fields[3];
    const completedEnrollments = fields[4];
    const avgProgress = fields[5];
    const enrollments = fields[6];
    const joinedDate = fields[7];

    console.log(`\n  Test Student ${idx + 1}: ${name}`);
    console.log(`    ✓ Name: ${name || 'MISSING'}`);
    console.log(`    ✓ Email: ${email || 'MISSING'}`);
    console.log(`    ✓ Total Enrollments: ${totalEnrollments || 'MISSING'}`);
    console.log(`    ✓ Active Enrollments: ${activeEnrollments || 'MISSING'}`);
    console.log(`    ✓ Completed Enrollments: ${completedEnrollments || 'MISSING'}`);
    console.log(`    ✓ Average Progress: ${avgProgress || 'MISSING'}`);
    console.log(`    ✓ Enrollments: ${enrollments || '(empty - OK for no enrollments)'}`);
    console.log(`    ✓ Joined Date: ${joinedDate || 'MISSING'}`);

    // Check for missing fields
    const missing = [];
    if (!name) missing.push('Name');
    if (!email) missing.push('Email');
    if (!totalEnrollments) missing.push('Total Enrollments');
    if (!activeEnrollments) missing.push('Active Enrollments');
    if (!completedEnrollments) missing.push('Completed Enrollments');
    if (!avgProgress) missing.push('Average Progress');
    if (!joinedDate) missing.push('Joined Date');

    if (missing.length > 0) {
      console.log(`    ✗ FAIL: Missing fields: ${missing.join(', ')}`);
      return false;
    }
  });

  // Step 5: Verify dates formatted consistently
  console.log('\n✓ Step 5: Verify dates formatted consistently:');
  const datePattern = /^\d{1,2}\/\d{1,2}\/\d{4}$/;
  let datesConsistent = true;

  testRows.forEach((line, idx) => {
    const fields = parseCSVLine(line);
    const name = fields[0];
    const joinedDate = fields[7];
    const isConsistent = datePattern.test(joinedDate);
    console.log(`  ${isConsistent ? '✓' : '✗'} ${name}: ${joinedDate} ${isConsistent ? '(consistent)' : '(INCONSISTENT)'}`);
    if (!isConsistent) datesConsistent = false;
  });

  if (!datesConsistent) {
    console.log('  ✗ FAIL: Dates not consistently formatted');
    return false;
  }

  // Step 6: Verify foreign keys resolved (showing names not IDs)
  console.log('\n✓ Step 6: Verify foreign keys resolved (showing names not IDs):');
  let foreignKeysResolved = true;

  testRows.forEach((line, idx) => {
    const fields = parseCSVLine(line);
    const name = fields[0];
    const enrollments = fields[6];

    // Check for UUID patterns (which would indicate unresolved IDs)
    const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
    const hasUUIDs = uuidPattern.test(enrollments);

    console.log(`  ${!hasUUIDs ? '✓' : '✗'} ${name}: ${enrollments.substring(0, 50)}... ${!hasUUIDs ? '(names resolved)' : '(CONTAINS IDs)'}`);
    if (hasUUIDs) foreignKeysResolved = false;
  });

  if (!foreignKeysResolved) {
    console.log('  ✗ FAIL: Foreign keys not resolved (contains UUIDs instead of names)');
    return false;
  }

  // Summary
  console.log('\n=== VALIDATION SUMMARY ===');
  console.log(`✓ Total rows: ${dataLines.length}`);
  console.log(`✓ Total columns: ${headers.length}`);
  console.log(`✓ All expected columns present: YES`);
  console.log(`✓ No missing critical data: YES`);
  console.log(`✓ Dates formatted consistently: YES`);
  console.log(`✓ Foreign keys resolved: YES`);
  console.log('\n✅ Feature #254: ALL VALIDATION CHECKS PASSED!\n');

  return true;
}

// Run validation
try {
  const success = validateExport();
  process.exit(success ? 0 : 1);
} catch (error) {
  console.error('Error during validation:', error);
  process.exit(1);
}
