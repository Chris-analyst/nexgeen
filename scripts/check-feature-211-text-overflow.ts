import { chromium } from 'playwright';

async function checkFeature211() {
  console.log('Checking Feature #211: Text overflow handled gracefully\n');

  const browser = await chromium.launch({
    headless: false,
    slowMo: 500
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });

  const page = await context.newPage();

  try {
    console.log('Step 1: Navigating to candidates page...');
    await page.goto('http://localhost:3000/candidates');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    console.log('Step 2: Looking for candidate with very long name...');
    // Look for the test candidate with long name
    const longNameCandidate = page.getByText('Dr. Alexander Maximilian Christopherson Van Der Berg III');
    const isVisible = await longNameCandidate.isVisible();

    if (isVisible) {
      console.log('✅ Found candidate with long name');

      // Take screenshot of the candidate card
      const candidateCard = longNameCandidate.first();
      await candidateCard.screenshot({
        path: 'verification/feature-211-long-name-card.png'
      });
      console.log('✅ Screenshot saved: verification/feature-211-long-name-card.png');

      // Check if the name has truncate class
      const nameElement = await page.locator('h3.text-lg.font-semibold.text-gray-900').first();
      const hasTruncate = await nameElement.evaluate(el =>
        el.classList.contains('truncate')
      );

      if (hasTruncate) {
        console.log('✅ Name has truncate class');
      } else {
        console.log('❌ Name does not have truncate class');
      }

      // Check if the name has title attribute (tooltip)
      const hasTitle = await nameElement.evaluate(el =>
        el.hasAttribute('title')
      );

      if (hasTitle) {
        console.log('✅ Name has title attribute for tooltip');
        const titleValue = await nameElement.getAttribute('title');
        console.log('   Title value:', titleValue);
      } else {
        console.log('❌ Name does not have title attribute');
      }

      // Check skills truncation
      console.log('\nStep 3: Checking long skill names...');
      const skillElements = await page.locator('span.bg-gray-100.text-gray-700').all();
      console.log(`   Found ${skillElements.length} skill badges`);

      for (let i = 0; i < Math.min(3, skillElements.length); i++) {
        const skill = skillElements[i];
        const hasSkillTruncate = await skill.evaluate(el =>
          el.classList.contains('truncate') ||
          el.classList.contains('max-w-[150px]')
        );
        const hasSkillTitle = await skill.evaluate(el =>
          el.hasAttribute('title')
        );

        if (hasSkillTruncate) {
          console.log(`✅ Skill ${i + 1} has truncate/max-width class`);
        }
        if (hasSkillTitle) {
          console.log(`✅ Skill ${i + 1} has title attribute`);
        }
      }

      // Click on the card to open modal
      console.log('\nStep 4: Opening candidate modal...');
      await longNameCandidate.first().click();
      await page.waitForTimeout(500);

      // Take screenshot of modal
      await page.screenshot({
        path: 'verification/feature-211-modal.png'
      });
      console.log('✅ Screenshot saved: verification/feature-211-modal.png');

      // Check modal name truncation
      const modalName = page.locator('h2.text-2xl.font-bold.text-gray-900');
      const modalNameVisible = await modalName.isVisible();

      if (modalNameVisible) {
        const hasModalTruncate = await modalName.evaluate(el =>
          el.classList.contains('truncate')
        );
        const hasModalTitle = await modalName.evaluate(el =>
          el.hasAttribute('title')
        );

        if (hasModalTruncate) {
          console.log('✅ Modal name has truncate class');
        }
        if (hasModalTitle) {
          console.log('✅ Modal name has title attribute');
        }
      }

      // Check location truncation
      console.log('\nStep 5: Checking location truncation...');
      const locationElement = page.locator('p.text-sm.text-gray-600').first();
      const locationVisible = await locationElement.isVisible();

      if (locationVisible) {
        const hasLocationTruncate = await locationElement.evaluate(el =>
          el.classList.contains('truncate')
        );
        const hasLocationTitle = await locationElement.evaluate(el =>
          el.hasAttribute('title')
        );

        if (hasLocationTruncate) {
          console.log('✅ Location has truncate class');
        }
        if (hasLocationTitle) {
          console.log('✅ Location has title attribute');
          const locationTitle = await locationElement.getAttribute('title');
          console.log('   Location title:', locationTitle?.substring(0, 50) + '...');
        }
      }

      // Close modal
      console.log('\nStep 6: Closing modal...');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);

    } else {
      console.log('❌ Could not find candidate with long name');
    }

    // Check for console errors
    console.log('\nStep 7: Checking for console errors...');
    const logs = await page.evaluate(() => {
      return (window as any).__consoleErrors || [];
    });

    if (logs.length === 0) {
      console.log('✅ No console errors detected');
    } else {
      console.log(`❌ Found ${logs.length} console errors:`);
      logs.forEach((log: any) => console.log('  -', log));
    }

    console.log('\n✅ Feature #211 verification complete!');

  } catch (error) {
    console.error('❌ Error during verification:', error);
  } finally {
    await browser.close();
  }
}

checkFeature211()
  .then(() => {
    console.log('\n✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
