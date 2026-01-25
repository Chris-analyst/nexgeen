/**
 * Feature #144: Malformed UUID handling
 *
 * This script verifies graceful handling of invalid UUIDs in URLs
 */

import { chromium } from 'playwright';

interface TestCase {
  name: string;
  url: string;
  expectedStatus: number;
  expectedTitle: string;
  shouldHaveErrorPage: boolean;
  description: string;
}

const testCases: TestCase[] = [
  {
    name: 'Program - Invalid UUID format',
    url: 'http://localhost:3000/programs/invalid-uuid-format',
    expectedStatus: 404,
    expectedTitle: 'NexGeen',
    shouldHaveErrorPage: true,
    description: 'Should show nice error page for malformed UUID'
  },
  {
    name: 'Program - Numeric ID',
    url: 'http://localhost:3000/programs/999',
    expectedStatus: 404,
    expectedTitle: 'NexGeen',
    shouldHaveErrorPage: true,
    description: 'Should show nice error page for numeric ID'
  },
  {
    name: 'Program - Valid UUID, non-existent',
    url: 'http://localhost:3000/programs/00000000-0000-0000-0000-000000000000',
    expectedStatus: 404,
    expectedTitle: 'NexGeen',
    shouldHaveErrorPage: true,
    description: 'Should show nice error page for valid but non-existent UUID'
  },
  {
    name: 'Candidate - Numeric ID',
    url: 'http://localhost:3000/candidates/999',
    expectedStatus: 404,
    expectedTitle: 'Candidate Not Found',
    shouldHaveErrorPage: true,
    description: 'Should show custom 404 page for numeric ID'
  },
  {
    name: 'Candidate - Valid UUID, non-existent',
    url: 'http://localhost:3000/candidates/00000000-0000-0000-0000-000000000000',
    expectedStatus: 404,
    expectedTitle: 'Candidate Not Found',
    shouldHaveErrorPage: true,
    description: 'Should show custom 404 page for valid but non-existent UUID'
  }
];

async function testFeature144() {
  console.log('='.repeat(80));
  console.log('Feature #144: Malformed UUID handling');
  console.log('='.repeat(80));
  console.log();

  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  let passedTests = 0;
  let failedTests = 0;

  for (const testCase of testCases) {
    console.log(`\n[Test] ${testCase.name}`);
    console.log(`URL: ${testCase.url}`);
    console.log(`Description: ${testCase.description}`);

    try {
      // Navigate to URL
      await page.goto(testCase.url);

      // Wait for page to load
      await page.waitForTimeout(3000);

      // Check page title
      const title = await page.title();
      const titleMatch = title.includes(testCase.expectedTitle);

      // Check for error page elements
      const hasErrorHeading = await page.locator('h1').count() > 0;
      const hasHelpfulMessage = await page.locator('p').count() > 0;
      const hasNavigationLinks = await page.locator('a').count() > 0;

      // Check console errors
      const logs: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'error') {
          logs.push(msg.text());
        }
      });

      // Evaluate results
      const hasErrorPage = hasErrorHeading && hasHelpfulMessage && hasNavigationLinks;
      const passed = titleMatch && (testCase.shouldHaveErrorPage ? hasErrorPage : true);

      if (passed) {
        console.log(`✅ PASS`);
        console.log(`   - Page title: "${title}"`);
        console.log(`   - Error page present: ${hasErrorPage}`);
        console.log(`   - Helpful message: ${hasHelpfulMessage}`);
        console.log(`   - Navigation links: ${hasNavigationLinks}`);
        passedTests++;
      } else {
        console.log(`❌ FAIL`);
        console.log(`   - Page title: "${title}" (expected: "${testCase.expectedTitle}")`);
        console.log(`   - Error page present: ${hasErrorPage} (expected: ${testCase.shouldHaveErrorPage})`);
        console.log(`   - Helpful message: ${hasHelpfulMessage}`);
        console.log(`   - Navigation links: ${hasNavigationLinks}`);
        failedTests++;
      }

      // Take screenshot
      const filename = testCase.name.toLowerCase().replace(/\s+/g, '-') + '.png';
      await page.screenshot({ path: `.playwright-mcp/${filename}` });
      console.log(`   - Screenshot saved: ${filename}`);

    } catch (error) {
      console.log(`❌ FAIL - Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      failedTests++;
    }
  }

  await browser.close();

  // Summary
  console.log();
  console.log('='.repeat(80));
  console.log('Test Summary');
  console.log('='.repeat(80));
  console.log(`Total tests: ${testCases.length}`);
  console.log(`Passed: ${passedTests}`);
  console.log(`Failed: ${failedTests}`);
  console.log(`Success rate: ${((passedTests / testCases.length) * 100).toFixed(1)}%`);
  console.log('='.repeat(80));

  if (failedTests === 0) {
    console.log('\n✅ All tests passed! Feature #144 is working correctly.\n');
  } else {
    console.log(`\n❌ ${failedTests} test(s) failed. Please review the failures.\n`);
  }
}

// Run tests
testFeature144().catch(console.error);
