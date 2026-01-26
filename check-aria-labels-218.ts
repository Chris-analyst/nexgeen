/**
 * Feature 218: ARIA labels on interactive elements
 *
 * This script audits the application for icon-only buttons and interactive elements
 * that require ARIA labels for accessibility.
 */

import { chromium } from 'playwright';

interface AriaAuditResult {
  url: string;
  iconOnlyButtons: Array<{
    selector: string;
    hasAriaLabel: boolean;
    ariaLabel?: string;
    innerHTML: string;
  }>;
  interactiveElements: Array<{
    tagName: string;
    hasAriaLabel: boolean;
    ariaLabel?: string;
    textLength: number;
    hasIcon: boolean;
  }>;
  summary: {
    totalButtons: number;
    iconOnlyButtons: number;
    iconOnlyWithAriaLabel: number;
    needsAriaLabel: number;
  };
}

async function auditPage(url: string): Promise<AriaAuditResult> {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });

  // Audit icon-only buttons
  const iconOnlyButtons = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    return buttons
      .filter(btn => {
        const text = btn.textContent?.trim() || '';
        const hasIcon = btn.querySelector('svg') !== null;
        // Icon-only buttons: has icon and very little or no text
        return hasIcon && text.length < 5;
      })
      .map(btn => ({
        selector: btn.tagName + (btn.className ? '.' + btn.className.split(' ')[0] : ''),
        hasAriaLabel: btn.hasAttribute('aria-label'),
        ariaLabel: btn.getAttribute('aria-label') || undefined,
        innerHTML: btn.innerHTML.substring(0, 100)
      }));
  });

  // Audit all interactive elements
  const interactiveElements = await page.evaluate(() => {
    const elements = Array.from(document.querySelectorAll('button, a[href], [role="button"]'));
    return elements
      .filter(el => el.querySelector('svg') !== null)
      .map(el => ({
        tagName: el.tagName,
        hasAriaLabel: el.hasAttribute('aria-label'),
        ariaLabel: el.getAttribute('aria-label') || undefined,
        textLength: el.textContent?.trim().length || 0,
        hasIcon: el.querySelector('svg') !== null
      }));
  });

  // Calculate summary
  const totalButtons = await page.evaluate(() => document.querySelectorAll('button').length);
  const iconOnlyWithAriaLabel = iconOnlyButtons.filter(btn => btn.hasAriaLabel).length;

  await browser.close();

  return {
    url,
    iconOnlyButtons,
    interactiveElements,
    summary: {
      totalButtons,
      iconOnlyButtons: iconOnlyButtons.length,
      iconOnlyWithAriaLabel,
      needsAriaLabel: iconOnlyButtons.length - iconOnlyWithAriaLabel
    }
  };
}

async function main() {
  const pages = [
    'http://localhost:3000',
    'http://localhost:3000/programs',
    'http://localhost:3000/placement',
    'http://localhost:3000/employers',
    'http://localhost:3000/candidates',
  ];

  console.log('='.repeat(80));
  console.log('ARIA LABELS AUDIT - Feature 218');
  console.log('='.repeat(80));

  for (const url of pages) {
    try {
      console.log(`\n📄 Auditing: ${url}`);
      const result = await auditPage(url);

      console.log(`  Total buttons: ${result.summary.totalButtons}`);
      console.log(`  Icon-only buttons: ${result.summary.iconOnlyButtons}`);
      console.log(`  With ARIA labels: ${result.summary.iconOnlyWithAriaLabel}`);
      console.log(`  Need ARIA labels: ${result.summary.needsAriaLabel}`);

      if (result.summary.needsAriaLabel > 0) {
        console.log('\n  ⚠️  Icon-only buttons MISSING ARIA labels:');
        result.iconOnlyButtons
          .filter(btn => !btn.hasAriaLabel)
          .forEach(btn => {
            console.log(`    - ${btn.selector}`);
            console.log(`      HTML: ${btn.innerHTML.substring(0, 50)}...`);
          });
      }

      if (result.summary.iconOnlyWithAriaLabel > 0) {
        console.log('\n  ✅ Icon-only buttons WITH ARIA labels:');
        result.iconOnlyButtons
          .filter(btn => btn.hasAriaLabel)
          .forEach(btn => {
            console.log(`    - ${btn.ariaLabel}`);
          });
      }
    } catch (error) {
      console.error(`  ❌ Error auditing ${url}:`, error);
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('AUDIT COMPLETE');
  console.log('='.repeat(80));
}

main().catch(console.error);
