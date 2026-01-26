#!/usr/bin/env tsx

/**
 * Verification Script for Feature #283: Framer Motion Page Transitions
 *
 * This script verifies that page transitions are properly implemented
 * with Framer Motion and configured to the correct duration (~200ms).
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const TESTS = [
  {
    name: 'PageTransition component exists',
    test: () => {
      const componentPath = join(process.cwd(), 'components/page-transition.tsx');
      return existsSync(componentPath);
    },
  },
  {
    name: 'PageTransition uses framer-motion',
    test: () => {
      const componentPath = join(process.cwd(), 'components/page-transition.tsx');
      const content = readFileSync(componentPath, 'utf-8');
      return content.includes("from 'framer-motion'") && content.includes('<motion.div');
    },
  },
  {
    name: 'PageTransition has fade-in animation',
    test: () => {
      const componentPath = join(process.cwd(), 'components/page-transition.tsx');
      const content = readFileSync(componentPath, 'utf-8');
      return content.includes('opacity') && content.includes('initial') && content.includes('animate');
    },
  },
  {
    name: 'PageTransition duration is ~200ms',
    test: () => {
      const componentPath = join(process.cwd(), 'components/page-transition.tsx');
      const content = readFileSync(componentPath, 'utf-8');
      // Check for duration: 0.2 (200ms) or 0.2 as specified in comments
      return content.includes('duration: 0.2') || content.includes('200ms');
    },
  },
  {
    name: 'PageTransition has smooth easing',
    test: () => {
      const componentPath = join(process.cwd(), 'components/page-transition.tsx');
      const content = readFileSync(componentPath, 'utf-8');
      return content.includes('ease') && (content.includes('easeOut') || content.includes('easeInOut'));
    },
  },
  {
    name: 'Template file exists',
    test: () => {
      const templatePath = join(process.cwd(), 'app/template.tsx');
      return existsSync(templatePath);
    },
  },
  {
    name: 'Template wraps pages with PageTransition',
    test: () => {
      const templatePath = join(process.cwd(), 'app/template.tsx');
      const content = readFileSync(templatePath, 'utf-8');
      return content.includes('PageTransition') && content.includes('{children}');
    },
  },
  {
    name: 'Template has correct export',
    test: () => {
      const templatePath = join(process.cwd(), 'app/template.tsx');
      const content = readFileSync(templatePath, 'utf-8');
      return content.includes('export default function RootTemplate');
    },
  },
];

let passed = 0;
let failed = 0;

console.log('🧪 Running Feature #283 Verification Tests...\n');

TESTS.forEach(({ name, test }) => {
  try {
    const result = test();
    if (result) {
      console.log(`✅ ${name}`);
      passed++;
    } else {
      console.log(`❌ ${name}`);
      failed++;
    }
  } catch (error) {
    console.log(`❌ ${name} - Error: ${error}`);
    failed++;
  }
});

console.log(`\n📊 Results: ${passed}/${TESTS.length} tests passed`);

if (failed > 0) {
  process.exit(1);
}
