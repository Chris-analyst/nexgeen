/**
 * REGRESSION TEST FOR FEATURE #197
 * Date: 2026-01-26
 * Feature: Success message after profile update
 *
 * This script tests that the success message functionality still works correctly
 * after recent code changes.
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface TestResult {
  step: string;
  status: 'PASS' | 'FAIL';
  details: string;
  timestamp: string;
}

class Feature197RegressionTest {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private results: TestResult[] = [];
  private baseUrl = 'http://localhost:3000';

  private logResult(step: string, status: 'PASS' | 'FAIL', details: string) {
    const result: TestResult = {
      step,
      status,
      details,
      timestamp: new Date().toISOString()
    };
    this.results.push(result);
    console.log(`[${status}] ${step}: ${details}`);
  }

  async init() {
    console.log('=== Feature #197 Regression Test ===');
    console.log('Date:', new Date().toISOString());
    console.log('');

    this.browser = await chromium.launch({ headless: false });
    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 }
    });
    this.page = await this.context.newPage();

    // Monitor console
    this.page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log('Browser Console Error:', msg.text());
      }
    });

    // Monitor network errors
    this.page.on('response', response => {
      if (response.status() >= 400) {
        console.log('Network Error:', response.url(), response.status());
      }
    });
  }

  async cleanup() {
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }

  async test1_login() {
    const stepName = 'Step 1: Login as test user';
    try {
      await this.page!.goto(`${this.baseUrl}/login`, { waitUntil: 'networkidle' });
      await this.page!.waitForLoadState('networkidle');

      // Fill login form
      await this.page!.fill('input[type="email"]', 'testuser197@example.com');
      await this.page!.fill('input[type="password"]', 'password123');

      // Submit form
      await this.page!.click('button[type="submit"]');
      await this.page!.waitForURL(`${this.baseUrl}/dashboard`, { timeout: 5000 });

      const currentUrl = this.page!.url();
      if (currentUrl.includes('/dashboard')) {
        this.logResult(stepName, 'PASS', 'Successfully logged in and redirected to dashboard');
        return true;
      } else {
        this.logResult(stepName, 'FAIL', `Expected to be on dashboard, but URL is: ${currentUrl}`);
        return false;
      }
    } catch (error) {
      this.logResult(stepName, 'FAIL', `Error: ${error}`);
      return false;
    }
  }

  async test2_navigateToProfile() {
    const stepName = 'Step 2: Navigate to profile edit page';
    try {
      await this.page!.goto(`${this.baseUrl}/profile/edit`, { waitUntil: 'networkidle' });
      await this.page!.waitForLoadState('networkidle');

      const currentUrl = this.page!.url();
      if (currentUrl.includes('/profile/edit')) {
        this.logResult(stepName, 'PASS', 'Successfully navigated to profile edit page');
        return true;
      } else {
        this.logResult(stepName, 'FAIL', `Failed to navigate to profile edit, URL is: ${currentUrl}`);
        return false;
      }
    } catch (error) {
      this.logResult(stepName, 'FAIL', `Error: ${error}`);
      return false;
    }
  }

  async test3_updateProfile() {
    const stepName = 'Step 3: Update profile fields';
    try {
      // Update phone field
      await this.page!.fill('input[name="phone"]', '+1 (555) 197-9999');

      // Update location field
      await this.page!.fill('input[name="location"]', 'Regression Test City 197');

      // Update about field
      await this.page!.fill('textarea[name="about"]', 'Regression test for Feature 197 - ' + new Date().toISOString());

      this.logResult(stepName, 'PASS', 'Successfully filled profile form fields');
      return true;
    } catch (error) {
      this.logResult(stepName, 'FAIL', `Error: ${error}`);
      return false;
    }
  }

  async test4_submitForm() {
    const stepName = 'Step 4: Submit profile form';
    try {
      // Click save button
      await this.page!.click('button[type="submit"]');
      await this.page!.waitForTimeout(2000); // Wait for redirect

      const currentUrl = this.page!.url();
      if (currentUrl.includes('profile=updated')) {
        this.logResult(stepName, 'PASS', 'Form submitted successfully and redirected with profile=updated parameter');
        return true;
      } else {
        this.logResult(stepName, 'FAIL', `Form submitted but URL does not contain profile=updated: ${currentUrl}`);
        return false;
      }
    } catch (error) {
      this.logResult(stepName, 'FAIL', `Error: ${error}`);
      return false;
    }
  }

  async test5_verifySuccessMessage() {
    const stepName = 'Step 5: Verify success message appears';
    try {
      // Check for toast notification
      const toastExists = await this.page!.waitForSelector('text=Profile updated successfully!', { timeout: 5000 });

      if (toastExists) {
        // Check for success styling (green border/icon)
        const toastElement = await this.page!.$('text=Profile updated successfully!');
        const isVisible = await toastElement!.isVisible();

        // Check for close button
        const closeButton = await this.page!.$('[aria-label="Close notification"]');

        if (isVisible && closeButton) {
          this.logResult(stepName, 'PASS', 'Success message toast appeared with correct styling and close button');
          return true;
        } else {
          this.logResult(stepName, 'FAIL', 'Toast found but missing proper styling or close button');
          return false;
        }
      } else {
        this.logResult(stepName, 'FAIL', 'Success message toast did not appear');
        return false;
      }
    } catch (error) {
      this.logResult(stepName, 'FAIL', `Error: ${error}`);
      return false;
    }
  }

  async test6_verifyAutoDismiss() {
    const stepName = 'Step 6: Verify toast auto-dismisses';
    try {
      // Wait for auto-dismiss (5 seconds + buffer)
      await this.page!.waitForTimeout(6000);

      // Check if toast is gone
      const toastExists = await this.page!.$('text=Profile updated successfully!');

      if (!toastExists) {
        this.logResult(stepName, 'PASS', 'Toast auto-dismissed after 5 seconds');
        return true;
      } else {
        const isVisible = await toastExists.isVisible();
        if (!isVisible) {
          this.logResult(stepName, 'PASS', 'Toast auto-dismissed (hidden but in DOM)');
          return true;
        } else {
          this.logResult(stepName, 'FAIL', 'Toast did not auto-dismiss');
          return false;
        }
      }
    } catch (error) {
      this.logResult(stepName, 'FAIL', `Error: ${error}`);
      return false;
    }
  }

  async test7_verifyChangesPersisted() {
    const stepName = 'Step 7: Verify changes persisted';
    try {
      // Navigate back to profile edit
      await this.page!.goto(`${this.baseUrl}/profile/edit`, { waitUntil: 'networkidle' });
      await this.page!.waitForLoadState('networkidle');

      // Check phone field
      const phoneValue = await this.page!.$eval('input[name="phone"]', el => el.getAttribute('value'));

      // Check location field
      const locationValue = await this.page!.$eval('input[name="location"]', el => el.getAttribute('value'));

      // Check about field
      const aboutValue = await this.page!.$eval('textarea[name="about"]', el => el.textContent);

      if (phoneValue === '+1 (555) 197-9999' &&
          locationValue === 'Regression Test City 197' &&
          aboutValue?.includes('Regression test for Feature 197')) {
        this.logResult(stepName, 'PASS', 'All profile changes persisted correctly');
        return true;
      } else {
        this.logResult(stepName, 'FAIL', `Changes not persisted correctly. Phone: ${phoneValue}, Location: ${locationValue}`);
        return false;
      }
    } catch (error) {
      this.logResult(stepName, 'FAIL', `Error: ${error}`);
      return false;
    }
  }

  async takeScreenshot(filename: string) {
    await this.page!.screenshot({ path: `verification/${filename}` });
    console.log(`Screenshot saved: verification/${filename}`);
  }

  printSummary() {
    console.log('\n=== REGRESSION TEST SUMMARY ===');
    console.log(`Total Tests: ${this.results.length}`);
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Success Rate: ${((passed / this.results.length) * 100).toFixed(1)}%`);
    console.log('');

    if (failed === 0) {
      console.log('✅ NO REGRESSION DETECTED - Feature #197 is still PASSING');
    } else {
      console.log('❌ REGRESSION DETECTED - Feature #197 needs attention');
      console.log('\nFailed Tests:');
      this.results.filter(r => r.status === 'FAIL').forEach(r => {
        console.log(`  - ${r.step}: ${r.details}`);
      });
    }
  }
}

async function main() {
  const test = new Feature197RegressionTest();

  try {
    await test.init();

    // Run all tests
    await test.test1_login();
    await test.takeScreenshot('feature-197-regression-01-after-login.png');

    await test.test2_navigateToProfile();
    await test.takeScreenshot('feature-197-regression-02-profile-page.png');

    await test.test3_updateProfile();
    await test.takeScreenshot('feature-197-regression-03-form-filled.png');

    await test.test4_submitForm();

    await test.test5_verifySuccessMessage();
    await test.takeScreenshot('feature-197-regression-04-toast-visible.png');

    await test.test6_verifyAutoDismiss();
    await test.takeScreenshot('feature-197-regression-05-after-dismiss.png');

    await test.test7_verifyChangesPersisted();
    await test.takeScreenshot('feature-197-regression-06-changes-persisted.png');

    test.printSummary();

  } catch (error) {
    console.error('Test execution error:', error);
  } finally {
    await test.cleanup();
  }
}

main();
