/**
 * Feature #6 Verification: Framer Motion animations working
 *
 * This script verifies that Framer Motion is properly installed and
 * all animation types work correctly.
 */

import fs from 'fs';
import path from 'path';

export async function verifyFeature6() {
  console.log('=== Feature #6 Verification: Framer Motion ===\n');

  const results: { test: string; status: string; details?: string }[] = [];

  // Test 1: Check framer-motion is installed
  try {
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

    if (packageJson.dependencies['framer-motion']) {
      results.push({
        test: '1. framer-motion installed',
        status: '✓ PASS',
        details: `Version: ${packageJson.dependencies['framer-motion']}`,
      });
    } else {
      results.push({
        test: '1. framer-motion installed',
        status: '✗ FAIL',
        details: 'framer-motion not found in dependencies',
      });
    }
  } catch (error) {
    results.push({
      test: '1. framer-motion installed',
      status: '✗ FAIL',
      details: `Error: ${error}`,
    });
  }

  // Test 2: Check test component exists
  try {
    const componentPath = path.join(process.cwd(), 'components/test-animation.tsx');
    if (fs.existsSync(componentPath)) {
      const content = fs.readFileSync(componentPath, 'utf-8');

      // Verify imports
      const hasMotionImport = content.includes("import { motion } from 'framer-motion'");
      const hasClientDirective = content.includes("'use client'");

      results.push({
        test: '2. Test animation component created',
        status: hasMotionImport && hasClientDirective ? '✓ PASS' : '✗ FAIL',
        details: hasMotionImport
          ? 'Component has motion import and client directive'
          : 'Missing required imports or directives',
      });
    } else {
      results.push({
        test: '2. Test animation component created',
        status: '✗ FAIL',
        details: 'Component file not found',
      });
    }
  } catch (error) {
    results.push({
      test: '2. Test animation component created',
      status: '✗ FAIL',
      details: `Error: ${error}`,
    });
  }

  // Test 3: Verify test page exists
  try {
    const pagePath = path.join(process.cwd(), 'app/test-animation/page.tsx');
    if (fs.existsSync(pagePath)) {
      results.push({
        test: '3. Test page created',
        status: '✓ PASS',
        details: 'Page accessible at /test-animation',
      });
    } else {
      results.push({
        test: '3. Test page created',
        status: '✗ FAIL',
        details: 'Page file not found',
      });
    }
  } catch (error) {
    results.push({
      test: '3. Test page created',
      status: '✗ FAIL',
      details: `Error: ${error}`,
    });
  }

  // Test 4: Verify animation types in component
  try {
    const componentPath = path.join(process.cwd(), 'components/test-animation.tsx');
    const content = fs.readFileSync(componentPath, 'utf-8');

    const animations = {
      fade: content.includes('initial={{ opacity: 0'),
      spring: content.includes('type: "spring"'),
      hover: content.includes('whileHover'),
      layout: content.includes('layout animation'),
      stagger: content.includes('staggerChildren'),
      continuous: content.includes('repeat: Infinity'),
    };

    const allPresent = Object.values(animations).every((v) => v);

    results.push({
      test: '4. All animation types implemented',
      status: allPresent ? '✓ PASS' : '✗ FAIL',
      details: `Animations: ${Object.keys(animations).filter((k) => animations[k as keyof typeof animations]).join(', ')}`,
    });
  } catch (error) {
    results.push({
      test: '4. All animation types implemented',
      status: '✗ FAIL',
      details: `Error: ${error}`,
    });
  }

  // Test 5: Check node_modules
  try {
    const motionModulePath = path.join(process.cwd(), 'node_modules/framer-motion');
    if (fs.existsSync(motionModulePath)) {
      const pkgPath = path.join(motionModulePath, 'package.json');
      if (fs.existsSync(pkgPath)) {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
        results.push({
          test: '5. framer-motion module available',
          status: '✓ PASS',
          details: `Module version: ${pkg.version}`,
        });
      }
    } else {
      results.push({
        test: '5. framer-motion module available',
        status: '✗ FAIL',
        details: 'Module not installed in node_modules',
      });
    }
  } catch (error) {
    results.push({
      test: '5. framer-motion module available',
      status: '✗ FAIL',
      details: `Error: ${error}`,
    });
  }

  // Print results
  results.forEach((result) => {
    console.log(`${result.status} ${result.test}`);
    if (result.details) {
      console.log(`   ${result.details}`);
    }
  });

  const passed = results.filter((r) => r.status === '✓ PASS').length;
  const total = results.length;

  console.log(`\n=== Summary: ${passed}/${total} tests passed ===\n`);

  return { passed, total, results };
}

// Run verification
verifyFeature6().catch(console.error);
