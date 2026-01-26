/**
 * Feature 218 Verification: ARIA labels on interactive elements
 *
 * This script checks that all icon-only buttons and links have proper ARIA labels.
 */

import { chromium } from 'playwright';

interface PageResult {
  url: string;
  iconOnlyButtons: number;
  iconOnlyButtonsWithAria: number;
  iconOnlyLinksWithAria: number;
  issues: string[];
  details: string[];
}

async function checkPage(url: string, width: number = 1920, height: number = 1080): Promise<PageResult> {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width, height } });

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 10000 });

    const result = await page.evaluate(() => {
      const issues: string[] = [];
      const details: string[] = [];
      let iconOnlyButtons = 0;
      let iconOnlyButtonsWithAria = 0;
      let iconOnlyLinksWithAria = 0;

      // Check all buttons
      const buttons = Array.from(document.querySelectorAll('button'));
      buttons.forEach(btn => {
        const text = btn.textContent?.trim() || '';
        const hasIcon = btn.querySelector('svg') !== null;
        const hasAriaLabel = btn.hasAttribute('aria-label');
        const ariaLabel = btn.getAttribute('aria-label');

        // Check for icon-only buttons
        if (hasIcon && text.length < 5) {
          iconOnlyButtons++;
          if (hasAriaLabel) {
            iconOnlyButtonsWithAria++;
            details.push(`✅ Button with aria-label: "${ariaLabel}"`);
          } else {
            issues.push(`❌ Icon-only button missing aria-label: ${btn.outerHTML.substring(0, 100)}...`);
          }
        }
      });

      // Check all links
      const links = Array.from(document.querySelectorAll('a[href]'));
      links.forEach(link => {
        const text = link.textContent?.trim() || '';
        const hasIcon = link.querySelector('svg') !== null;
        const hasAriaLabel = link.hasAttribute('aria-label');
        const ariaLabel = link.getAttribute('aria-label');

        // Check for icon-only links
        if (hasIcon && text.length < 5) {
          if (hasAriaLabel) {
            iconOnlyLinksWithAria++;
            details.push(`✅ Link with aria-label: "${ariaLabel}"`);
          } else {
            issues.push(`❌ Icon-only link missing aria-label: ${link.outerHTML.substring(0, 100)}...`);
          }
        }
      });

      // Check all elements with aria-label
      const withAria = Array.from(document.querySelectorAll('[aria-label]'));
      withAria.forEach(el => {
        const label = el.getAttribute('aria-label');
        const tag = el.tagName.toLowerCase();
        details.push(`ℹ️  ${tag} has aria-label: "${label}"`);
      });

      return {
        iconOnlyButtons,
        iconOnlyButtonsWithAria,
        iconOnlyLinksWithAria,
        issues,
        details
      };
    });

    await browser.close();
    return {
      url,
      ...result
    };

  } catch (error) {
    await browser.close();
    return {
      url,
      iconOnlyButtons: 0,
      iconOnlyButtonsWithAria: 0,
      iconOnlyLinksWithAria: 0,
      issues: [`Failed to load page: ${error}`],
      details: []
    };
  }
}

async function main() {
  const pages = [
    { url: 'http://localhost:3000', width: 1920, height: 1080, name: 'Homepage (Desktop)' },
    { url: 'http://localhost:3000', width: 375, height: 667, name: 'Homepage (Mobile)' },
    { url: 'http://localhost:3000/programs', width: 1920, height: 1080, name: 'Programs Page' },
    { url: 'http://localhost:3000/placement', width: 1920, height: 1080, name: 'Placement Page' },
    { url: 'http://localhost:3000/employers', width: 1920, height: 1080, name: 'Employers Page' },
    { url: 'http://localhost:3000/candidates', width: 1920, height: 1080, name: 'Candidates Page' },
  ];

  console.log('\n' + '='.repeat(80));
  console.log('FEATURE 218: ARIA LABELS ON INTERACTIVE ELEMENTS');
  console.log('='.repeat(80));

  let totalIssues = 0;
  let totalIconOnlyButtons = 0;
  let totalIconOnlyButtonsWithAria = 0;
  let totalIconOnlyLinksWithAria = 0;

  for (const pageConfig of pages) {
    console.log(`\n📄 Checking: ${pageConfig.name}`);
    console.log(`   URL: ${pageConfig.url}`);

    const result = await checkPage(pageConfig.url, pageConfig.width, pageConfig.height);

    console.log(`   Icon-only buttons: ${result.iconOnlyButtons}`);
    console.log(`   With ARIA labels: ${result.iconOnlyButtonsWithAria}`);
    console.log(`   Icon-only links with ARIA: ${result.iconOnlyLinksWithAria}`);

    if (result.issues.length > 0) {
      console.log(`   ⚠️  Issues found: ${result.issues.length}`);
      result.issues.forEach(issue => console.log(`      ${issue}`));
      totalIssues += result.issues.length;
    } else {
      console.log(`   ✅ No issues found`);
    }

    if (result.details.length > 0 && result.details.length < 10) {
      result.details.forEach(detail => console.log(`      ${detail}`));
    }

    totalIconOnlyButtons += result.iconOnlyButtons;
    totalIconOnlyButtonsWithAria += result.iconOnlyButtonsWithAria;
    totalIconOnlyLinksWithAria += result.iconOnlyLinksWithAria;
  }

  console.log('\n' + '='.repeat(80));
  console.log('SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total icon-only buttons found: ${totalIconOnlyButtons}`);
  console.log(`Icon-only buttons with ARIA labels: ${totalIconOnlyButtonsWithAria}`);
  console.log(`Icon-only links with ARIA labels: ${totalIconOnlyLinksWithAria}`);
  console.log(`Total issues: ${totalIssues}`);

  if (totalIssues === 0) {
    console.log('\n✅ ALL CHECKS PASSED - Feature 218 is complete!');
  } else {
    console.log(`\n❌ ${totalIssues} issue(s) found - needs attention`);
  }

  console.log('='.repeat(80) + '\n');
}

main().catch(console.error);
