/**
 * Feature #208: No horizontal scroll on mobile
 *
 * Verification script to ensure no horizontal scrollbar appears on mobile viewport
 */

async function checkNoHorizontalScroll() {
  const pages = [
    'http://localhost:3000/',
    'http://localhost:3000/programs',
    'http://localhost:3000/sign-in',
    'http://localhost:3000/sign-up',
    'http://localhost:3000/candidates',
  ];

  const mobileWidth = 375;
  const results: any[] = [];

  console.log('='.repeat(70));
  console.log('Feature #208: No horizontal scroll on mobile - VERIFICATION');
  console.log('='.repeat(70));
  console.log(`Testing at viewport width: ${mobileWidth}px`);
  console.log('');

  for (const url of pages) {
    const pageName = url.replace('http://localhost:3000/', '/') || '/home';
    console.log(`\nTesting: ${pageName}`);
    console.log('-'.repeat(70));

    // Navigate to page
    await page.goto(url);
    await page.setViewportSize({ width: mobileWidth, height: 667 });

    // Wait for page to load
    await page.waitForTimeout(1000);

    // Check for horizontal scroll
    const scrollCheck = await page.evaluate(() => {
      const body = document.body;
      const html = document.documentElement;

      return {
        documentWidth: body.scrollWidth,
        viewportWidth: window.innerWidth,
        hasHorizontalScroll: body.scrollWidth > window.innerWidth,
        bodyOverflow: getComputedStyle(body).overflowX,
        htmlOverflow: getComputedStyle(html).overflowX,
        bodyMaxWidth: getComputedStyle(body).maxWidth,
        htmlMaxWidth: getComputedStyle(html).maxWidth,
      };
    });

    console.log(`Document Width: ${scrollCheck.documentWidth}px`);
    console.log(`Viewport Width: ${scrollCheck.viewportWidth}px`);
    console.log(`Has Horizontal Scroll: ${scrollCheck.hasHorizontalScroll ? '❌ YES' : '✅ NO'}`);
    console.log(`Body Overflow-X: ${scrollCheck.bodyOverflow}`);
    console.log(`HTML Overflow-X: ${scrollCheck.htmlOverflow}`);
    console.log(`Body Max-Width: ${scrollCheck.bodyMaxWidth}`);
    console.log(`HTML Max-Width: ${scrollCheck.htmlMaxWidth}`);

    results.push({
      page: pageName,
      ...scrollCheck,
      passed: !scrollCheck.hasHorizontalScroll && scrollCheck.bodyOverflow === 'hidden'
    });

    // Scroll through page to ensure no horizontal scroll appears during vertical scrolling
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });

    const scrollAfterCheck = await page.evaluate(() => ({
      documentWidth: document.body.scrollWidth,
      viewportWidth: window.innerWidth,
      hasHorizontalScroll: document.body.scrollWidth > window.innerWidth,
      scrollY: window.scrollY
    }));

    console.log(`After scrolling - Document Width: ${scrollAfterCheck.documentWidth}px`);
    console.log(`After scrolling - Has Horizontal Scroll: ${scrollAfterCheck.hasHorizontalScroll ? '❌ YES' : '✅ NO'}`);
  }

  console.log('\n' + '='.repeat(70));
  console.log('SUMMARY');
  console.log('='.repeat(70));

  const allPassed = results.every(r => r.passed);

  results.forEach(result => {
    console.log(`${result.page}: ${result.passed ? '✅ PASS' : '❌ FAIL'}`);
  });

  console.log('\n' + '='.repeat(70));
  console.log(`Overall Result: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
  console.log('='.repeat(70));

  return allPassed;
}

// Run the check
checkNoHorizontalScroll();
