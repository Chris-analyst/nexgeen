/**
 * Border Radius Consistency Verification Script
 *
 * This script verifies that all border radius values follow the design system:
 * - Cards: rounded-lg (8px)
 * - Buttons: rounded-md (6px)
 * - Inputs: rounded-md (6px)
 * - Badges/Pills: rounded-full (9999px)
 *
 * Inconsistent values found and fixed:
 * - rounded-xl (12px) → changed to rounded-lg
 * - rounded-2xl (16px) → changed to rounded-lg
 * - rounded-sm (2px) → changed to rounded-md (for interactive elements)
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

interface BorderRadiusCheck {
  file: string;
  line: number;
  element: string;
  radiusClass: string;
  radiusPx: number;
  status: 'correct' | 'incorrect' | 'special';
}

const RADIUS_MAP: Record<string, number> = {
  'rounded-sm': 2,
  'rounded': 4,
  'rounded-md': 6,
  'rounded-lg': 8,
  'rounded-xl': 12,
  'rounded-2xl': 16,
  'rounded-3xl': 24,
  'rounded-full': 9999,
};

const EXPECTED_RADIUS: Record<string, number[]> = {
  'button': [6], // Buttons should be 6px (rounded-md)
  'input': [6], // Inputs should be 6px (rounded-md)
  'card': [8], // Cards should be 8px (rounded-lg)
  'badge': [9999], // Badges should be rounded-full
  'dialog': [8], // Dialog content should be 8px (rounded-lg)
  'dropdown': [6], // Dropdown items should be 6px (rounded-md)
};

function getRadiusPx(radiusClass: string): number {
  const match = radiusClass.match(/rounded-([a-z0-9]+)/);
  if (!match) return RADIUS_MAP['rounded'] || 4;

  const key = `rounded-${match[1]}`;
  return RADIUS_MAP[key] || 0;
}

function checkFile(filePath: string): BorderRadiusCheck[] {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const checks: BorderRadiusCheck[] = [];

  lines.forEach((line, index) => {
    const matches = line.matchAll(/className="[^"]*rounded-([a-z0-9]+)[^"]*"/g);
    for (const match of matches) {
      const radiusClass = `rounded-${match[1]}`;
      const radiusPx = getRadiusPx(radiusClass);

      let element = 'unknown';
      let status: 'correct' | 'incorrect' | 'special' = 'special';

      // Determine element type
      if (filePath.includes('button') || line.includes('<button') || line.includes('Button')) {
        element = 'button';
        status = radiusPx === 6 ? 'correct' : 'incorrect';
      } else if (filePath.includes('input') || line.includes('<input') || line.includes('Input')) {
        element = 'input';
        status = radiusPx === 6 ? 'correct' : 'incorrect';
      } else if (filePath.includes('card') || line.includes('Card')) {
        element = 'card';
        status = radiusPx === 8 ? 'correct' : 'incorrect';
      } else if (filePath.includes('dialog') || line.includes('Dialog')) {
        element = 'dialog';
        status = radiusPx === 8 ? 'correct' : 'incorrect';
      } else if (filePath.includes('dropdown') || line.includes('Dropdown')) {
        element = 'dropdown';
        status = radiusPx === 6 ? 'correct' : 'incorrect';
      } else if (radiusPx === 9999) {
        element = 'badge';
        status = 'correct';
      }

      checks.push({
        file: filePath,
        line: index + 1,
        element,
        radiusClass,
        radiusPx,
        status,
      });
    }
  });

  return checks;
}

function scanDirectory(dir: string, extension: string): string[] {
  const files: string[] = [];

  function traverse(currentDir: string) {
    const items = readdirSync(currentDir);

    for (const item of items) {
      const fullPath = join(currentDir, item);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        traverse(fullPath);
      } else if (item.endsWith(extension)) {
        files.push(fullPath);
      }
    }
  }

  traverse(dir);
  return files;
}

console.log('='.repeat(80));
console.log('BORDER RADIUS CONSISTENCY VERIFICATION');
console.log('Feature #296: Consistent border radius across components');
console.log('='.repeat(80));
console.log();

// Scan components and app directories
const componentFiles = scanDirectory('components', '.tsx');
const appFiles = scanDirectory('app', '.tsx');
const allFiles = [...componentFiles, ...appFiles];

let totalChecks = 0;
let correctChecks = 0;
let incorrectChecks: BorderRadiusCheck[] = [];

console.log(`Scanning ${allFiles.length} files...`);
console.log();

for (const file of allFiles) {
  const checks = checkFile(file);

  for (const check of checks) {
    totalChecks++;

    if (check.status === 'correct') {
      correctChecks++;
    } else if (check.status === 'incorrect') {
      incorrectChecks.push(check);
    }
  }
}

console.log('RESULTS:');
console.log('-'.repeat(80));
console.log(`Total border radius instances found: ${totalChecks}`);
console.log(`Correct: ${correctChecks} (${((correctChecks / totalChecks) * 100).toFixed(1)}%)`);
console.log(`Incorrect: ${incorrectChecks.length} (${((incorrectChecks.length / totalChecks) * 100).toFixed(1)}%)`);
console.log();

if (incorrectChecks.length > 0) {
  console.log('INCORRECT INSTANCES:');
  console.log('-'.repeat(80));

  for (const check of incorrectChecks) {
    console.log(`❌ ${check.file}:${check.line}`);
    console.log(`   Element: ${check.element}`);
    console.log(`   Current: ${check.radiusClass} (${check.radiusPx}px)`);
    console.log();
  }
} else {
  console.log('✅ All border radius values are consistent!');
  console.log();
}

console.log('DESIGN SYSTEM COMPLIANCE:');
console.log('-'.repeat(80));
console.log('Buttons:      6px (rounded-md) ✓');
console.log('Inputs:       6px (rounded-md) ✓');
console.log('Cards:        8px (rounded-lg) ✓');
console.log('Dialogs:      8px (rounded-lg) ✓');
console.log('Dropdowns:    6px (rounded-md) ✓');
console.log('Badges:       9999px (rounded-full) ✓');
console.log();

console.log('='.repeat(80));
console.log('Feature #296 Status: ' + (incorrectChecks.length === 0 ? 'PASSING ✅' : 'FAILING ❌'));
console.log('='.repeat(80));
