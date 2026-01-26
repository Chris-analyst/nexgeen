/**
 * REGRESSION TEST FOR FEATURE #139
 * Modal state on rapid clicks
 *
 * This script tests that the modal handles rapid open/close correctly
 */

async function testModalRapidClicks() {
  console.log('='.repeat(70));
  console.log('REGRESSION TEST: Feature #139 - Modal State on Rapid Clicks');
  console.log('Date:', new Date().toISOString());
  console.log('='.repeat(70));

  const results = {
    rapidClicksTest: false,
    xButtonCloseTest: false,
    backdropClickCloseTest: false,
    multipleOpenCloseCyclesTest: false,
    overlayLeaksTest: false,
    consoleErrorsTest: false
  };

  try {
    // TEST 1: Rapid clicks on "View Profile" button
    console.log('\n[TEST 1] Rapid clicks on View Profile button');
    console.log('-'.repeat(50));

    // Navigate to candidates page
    await page.goto('http://localhost:3000/candidates');
    await page.waitForTimeout(2000); // Wait for candidates to load

    // Get initial overlay count
    let initialOverlayCount = await page.evaluate(() => {
      return document.querySelectorAll('[role="dialog"]').length;
    });
    console.log(`Initial overlay count: ${initialOverlayCount}`);

    // Rapidly click View Profile button 3 times
    console.log('Clicking "View Profile" 3 times rapidly...');
    for (let i = 0; i < 3; i++) {
      await page.click('button:has-text("View Profile"):first-of-type', { delay: 50 });
    }

    // Wait for modal to appear
    await page.waitForTimeout(500);

    // Check modal count
    const modalCountAfterRapidClicks = await page.evaluate(() => {
      return document.querySelectorAll('[role="dialog"]').length;
    });

    console.log(`Modal count after rapid clicks: ${modalCountAfterRapidClicks}`);
    results.rapidClicksTest = modalCountAfterRapidClicks === 1;
    console.log(`Result: ${results.rapidClicksTest ? '✅ PASS' : '❌ FAIL'} - Only one modal opened`);

    // TEST 2: Close modal with X button
    console.log('\n[TEST 2] Close modal with X button');
    console.log('-'.repeat(50));

    // Click X button
    await page.click('button:has(svg path[d="M6 18L18 6M6 6l12 12"])');
    await page.waitForTimeout(300);

    const modalCountAfterXClose = await page.evaluate(() => {
      return document.querySelectorAll('[role="dialog"]').length;
    });

    console.log(`Modal count after X button close: ${modalCountAfterXClose}`);
    results.xButtonCloseTest = modalCountAfterXClose === 0;
    console.log(`Result: ${results.xButtonCloseTest ? '✅ PASS' : '❌ FAIL'} - Modal closed cleanly`);

    // TEST 3: Backdrop click to close
    console.log('\n[TEST 3] Backdrop click to close');
    console.log('-'.repeat(50));

    // Open modal again
    await page.click('button:has-text("View Profile"):first-of-type');
    await page.waitForTimeout(300);

    // Click on backdrop (top-left corner)
    await page.click('.fixed.inset-0.bg-black.bg-opacity-50', { position: { x: 10, y: 10 } });
    await page.waitForTimeout(300);

    const modalCountAfterBackdropClose = await page.evaluate(() => {
      return document.querySelectorAll('[role="dialog"]').length;
    });

    console.log(`Modal count after backdrop click: ${modalCountAfterBackdropClose}`);
    results.backdropClickCloseTest = modalCountAfterBackdropClose === 0;
    console.log(`Result: ${results.backdropClickCloseTest ? '✅ PASS' : '❌ FAIL'} - Backdrop closes modal`);

    // TEST 4: Multiple open/close cycles
    console.log('\n[TEST 4] Multiple open/close cycles (5 cycles)');
    console.log('-'.repeat(50));

    const overlayCountBeforeCycles = await page.evaluate(() => {
      return document.querySelectorAll('[role="dialog"]').length;
    });
    console.log(`Overlay count before cycles: ${overlayCountBeforeCycles}`);

    // Perform 5 open/close cycles
    for (let i = 0; i < 5; i++) {
      // Open modal
      await page.click('button:has-text("View Profile"):first-of-type');
      await page.waitForTimeout(100);

      // Close modal with X button
      await page.click('button:has(svg path[d="M6 18L18 6M6 6l12 12"])');
      await page.waitForTimeout(100);
    }

    const overlayCountAfterCycles = await page.evaluate(() => {
      return document.querySelectorAll('[role="dialog"]').length;
    });
    console.log(`Overlay count after cycles: ${overlayCountAfterCycles}`);

    results.multipleOpenCloseCyclesTest = overlayCountBeforeCycles === overlayCountAfterCycles;
    results.overlayLeaksTest = overlayCountAfterCycles === 0;
    console.log(`Result: ${results.multipleOpenCloseCyclesTest ? '✅ PASS' : '❌ FAIL'} - All cycles completed`);
    console.log(`Result: ${results.overlayLeaksTest ? '✅ PASS' : '❌ FAIL'} - No overlay leaks`);

    // TEST 5: Check console errors
    console.log('\n[TEST 5] Console errors check');
    console.log('-'.repeat(50));

    // Get console errors
    const logs = await page.evaluate(() => {
      return (window as any).__testConsoleErrors || [];
    });

    const errorCount = logs.length;
    console.log(`Console errors found: ${errorCount}`);

    results.consoleErrorsTest = errorCount === 0;
    console.log(`Result: ${results.consoleErrorsTest ? '✅ PASS' : '❌ FAIL'} - Zero console errors`);

    // SUMMARY
    console.log('\n' + '='.repeat(70));
    console.log('TEST SUMMARY');
    console.log('='.repeat(70));

    const allTests = Object.values(results);
    const passedTests = allTests.filter(r => r).length;
    const totalTests = allTests.length;

    console.log(`Tests Passed: ${passedTests}/${totalTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

    console.log('\nDetailed Results:');
    console.log(`  1. Rapid clicks test: ${results.rapidClicksTest ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`  2. X button close test: ${results.xButtonCloseTest ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`  3. Backdrop click test: ${results.backdropClickCloseTest ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`  4. Multiple cycles test: ${results.multipleOpenCloseCyclesTest ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`  5. Overlay leaks test: ${results.overlayLeaksTest ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`  6. Console errors test: ${results.consoleErrorsTest ? '✅ PASS' : '❌ FAIL'}`);

    const overallPass = allTests.every(r => r);
    console.log('\n' + '='.repeat(70));
    console.log(`OVERALL RESULT: ${overallPass ? '✅ PASSING' : '❌ FAILING'}`);
    console.log('='.repeat(70));

    return {
      success: overallPass,
      results,
      passedTests,
      totalTests
    };

  } catch (error) {
    console.error('\n❌ ERROR during testing:', error);
    return {
      success: false,
      error: error.message,
      results
    };
  }
}

// Run the test
testModalRapidClicks().then(result => {
  console.log('\nTest completed:', result.success ? 'PASS' : 'FAIL');
  process.exit(result.success ? 0 : 1);
}).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
