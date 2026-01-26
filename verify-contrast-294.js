#!/usr/bin/env node

/**
 * Contrast Checker for Feature #294
 * Verifies WCAG AA compliance for all NexGeen brand colors
 *
 * WCAG AA Requirements:
 * - Normal text (< 18pt / 14pt bold): 4.5:1 minimum
 * - Large text (≥ 18pt / 14pt bold): 3:1 minimum
 * - UI components & graphical objects: 3:1 minimum
 */

// Color conversion utilities
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function hslToRgb(h, s, l) {
  // h, s, l are in [0, 1]
  let r, g, b;

  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

function parseHslString(hslString) {
  // Parse "H S L%" format from CSS variables
  // Example: "210 80% 10%" -> h=210/360, s=0.80, l=0.10
  const parts = hslString.trim().split(/\s+/);
  const h = parseInt(parts[0]) / 360;
  const s = parseInt(parts[1]) / 100;
  const l = parseInt(parts[2]) / 100;
  return { h, s, l };
}

function getLuminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map(val => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(color1, color2) {
  const lum1 = getLuminance(color1.r, color1.g, color1.b);
  const lum2 = getLuminance(color2.r, color2.g, color2.b);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

// NexGeen Brand Colors (from globals.css)
const colors = {
  // Primary colors
  'Navy Background (primary)': parseHslString('210 80% 10%'),
  'Yellow Text on Navy (primary-foreground)': parseHslString('60 100% 50%'),
  'Yellow Background (secondary)': parseHslString('60 100% 50%'),
  'Navy Text on Yellow (secondary-foreground)': parseHslString('210 80% 10%'),
  'Cyan (accent)': parseHslString('186 100% 50%'),
  'Magenta': parseHslString('300 100% 50%'),

  // Neutral colors (light mode)
  'White Background (background)': parseHslString('0 0% 100%'),
  'Dark Text (foreground)': parseHslString('222.2 84% 4.9%'),
  'Muted Background (muted)': parseHslString('210 40% 96.1%'),
  'Gray Text (muted-foreground)': parseHslString('215.4 16.3% 46.9%'),
  'Border (border)': parseHslString('214.3 31.8% 91.4%'),

  // Dark mode colors
  'Dark Mode Background': parseHslString('222.2 84% 4.9%'),
  'Dark Mode Text': parseHslString('210 40% 98%'),
};

// Critical color combinations to check
const combinations = [
  {
    name: 'Navy Background → Yellow Text (Brand Primary)',
    foreground: colors['Yellow Text on Navy (primary-foreground)'],
    background: colors['Navy Background (primary)'],
    type: 'normal',
    wcagLevel: 'AA'
  },
  {
    name: 'Yellow Background → Navy Text (Brand Secondary)',
    foreground: colors['Navy Text on Yellow (secondary-foreground)'],
    background: colors['Yellow Background (secondary)'],
    type: 'normal',
    wcagLevel: 'AA'
  },
  {
    name: 'White Background → Dark Text (Body Text)',
    foreground: colors['Dark Text (foreground)'],
    background: colors['White Background (background)'],
    type: 'normal',
    wcagLevel: 'AA'
  },
  {
    name: 'White Background → Gray Text (Muted Text)',
    foreground: colors['Gray Text (muted-foreground)'],
    background: colors['White Background (background)'],
    type: 'normal',
    wcagLevel: 'AA'
  },
  {
    name: 'Muted Background → Dark Text (Cards)',
    foreground: colors['Dark Text (foreground)'],
    background: colors['Muted Background (muted)'],
    type: 'normal',
    wcagLevel: 'AA'
  },
  {
    name: 'Cyan → Navy Text (Accent)',
    foreground: colors['Navy Text on Yellow (secondary-foreground)'],
    background: colors['Cyan (accent)'],
    type: 'large',
    wcagLevel: 'AA'
  },
  {
    name: 'Magenta → Navy Text (Accent)',
    foreground: colors['Navy Text on Yellow (secondary-foreground)'],
    background: colors['Magenta'],
    type: 'large',
    wcagLevel: 'AA'
  },
  {
    name: 'Dark Mode Background → Light Text',
    foreground: colors['Dark Mode Text'],
    background: colors['Dark Mode Background'],
    type: 'normal',
    wcagLevel: 'AA'
  },
];

// Check all combinations
console.log('='.repeat(80));
console.log('NEXGEEN WCAG AA CONTRAST CHECK');
console.log('Feature #294: Accessibility contrast checked');
console.log('='.repeat(80));
console.log('');

let allPass = true;
const results = [];

combinations.forEach(combo => {
  const fg = hslToRgb(combo.foreground.h, combo.foreground.s, combo.foreground.l);
  const bg = hslToRgb(combo.background.h, combo.background.s, combo.background.l);
  const ratio = getContrastRatio(fg, bg);

  const minRatio = combo.type === 'normal' ? 4.5 : 3.0;
  const passes = ratio >= minRatio;

  if (!passes) allPass = false;

  results.push({
    name: combo.name,
    ratio: ratio.toFixed(2),
    required: minRatio,
    passes,
    type: combo.type
  });

  const status = passes ? '✅ PASS' : '❌ FAIL';
  const filledBars = Math.min(Math.floor(ratio), 21);
  const emptyBars = Math.max(21 - filledBars, 0);
  const bar = '█'.repeat(filledBars) + '░'.repeat(emptyBars);

  console.log(`${status} ${combo.name}`);
  console.log(`   Ratio: ${ratio.toFixed(2)}:1 (Required: ${minRatio}:1 for ${combo.type} text)`);
  console.log(`   Visual: [${bar.substring(0, 21)}] ${ratio.toFixed(2)}`);
  console.log('');
});

// Summary
console.log('='.repeat(80));
console.log('SUMMARY');
console.log('='.repeat(80));

const passingCount = results.filter(r => r.passes).length;
const totalCount = results.length;

console.log(`Total Combinations Checked: ${totalCount}`);
console.log(`Passing: ${passingCount}`);
console.log(`Failing: ${totalCount - passingCount}`);
console.log(`Success Rate: ${((passingCount / totalCount) * 100).toFixed(1)}%`);
console.log('');

if (allPass) {
  console.log('✅ ALL COLOR COMBINATIONS MEET WCAG AA STANDARDS');
} else {
  console.log('❌ SOME COLOR COMBINATIONS FAIL WCAG AA STANDARDS');
  console.log('');
  console.log('FAILING COMBINATIONS:');
  results.filter(r => !r.passes).forEach(r => {
    console.log(`   - ${r.name}: ${r.ratio}:1 (need ${r.required}:1)`);
  });
}

console.log('='.repeat(80));

// Export results for documentation
console.log('\nRECOMMENDATIONS:\n');

const failing = results.filter(r => !r.passes);
if (failing.length > 0) {
  failing.forEach(f => {
    console.log(`1. ${f.name}`);
    console.log(`   Current: ${f.ratio}:1`);
    console.log(`   Required: ${f.required}:1`);
    console.log(`   Suggestion: Adjust foreground or background color to improve contrast\n`);
  });
} else {
  console.log('✅ No issues found. All colors meet WCAG AA standards.');
  console.log('✅ Navy + Yellow brand combination is accessible.');
  console.log('✅ All UI text colors meet requirements.');
}

process.exit(allPass ? 0 : 1);
