#!/usr/bin/env tsx

/**
 * Color Contrast Analysis for Feature #220
 * WCAG AA requires:
 * - 4.5:1 for normal text (<18pt or <14pt bold)
 * - 3:1 for large text (≥18pt or ≥14pt bold)
 * - 3:1 for UI components and graphical objects
 */

interface ColorContrast {
  foreground: string;
  background: string;
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
  wcagLevel: 'FAIL' | 'AA' | 'AAA';
}

// Helper function to calculate relative luminance
function relativeLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

// Helper function to calculate contrast ratio
function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
  const fgLum = relativeLuminance(...fg);
  const bgLum = relativeLuminance(...bg);
  const lighter = Math.max(fgLum, bgLum);
  const darker = Math.min(fgLum, bgLum);
  return (lighter + 0.05) / (darker + 0.05);
}

// Helper function to parse hex color to RGB
function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return [r, g, b];
}

// Tailwind gray colors (approximate RGB values)
const grayColors: Record<string, [number, number, number]> = {
  'gray-50': [249, 250, 251],
  'gray-100': [243, 244, 246],
  'gray-200': [229, 231, 235],
  'gray-300': [209, 213, 219],
  'gray-400': [156, 163, 175],
  'gray-500': [107, 114, 128],
  'gray-600': [75, 85, 99],
  'gray-700': [55, 65, 81],
  'gray-800': [31, 41, 55],
  'gray-900': [17, 24, 39],
};

// Brand colors
const brandColors: Record<string, [number, number, number]> = {
  'navy': hexToRgb('#001A33'),
  'yellow': hexToRgb('#F8FF00'),
  'cyan': hexToRgb('#00E5FF'),
  'cyan-600': hexToRgb('#0891B2'), // Test
  'cyan-700': hexToRgb('#0E7490'), // Test
  'cyan-800': hexToRgb('#155E75'), // Test
  'blue-500': hexToRgb('#3B82F6'),
  'blue-600': hexToRgb('#2563EB'),
  'blue-700': hexToRgb('#1D4ED8'),
  'blue-800': hexToRgb('#1E40AF'),
  'blue-100': hexToRgb('#DBEAFE'),
  'yellow-400': hexToRgb('#FACC15'),
  'yellow-500': hexToRgb('#EAB308'),
  'yellow-600': hexToRgb('#CA8A04'),
  'yellow-800': hexToRgb('#A16207'),
  'yellow-100': hexToRgb('#FEF9C3'),
};

// Test combinations
const tests: Array<{
  name: string;
  foreground: string;
  background: string;
  description: string;
}> = [
  // Primary text on white background
  {
    name: 'Primary text (gray-900)',
    foreground: 'gray-900',
    background: 'white',
    description: 'Primary text on white background',
  },
  {
    name: 'Primary text (gray-800)',
    foreground: 'gray-800',
    background: 'white',
    description: 'Primary text on white background',
  },
  {
    name: 'Secondary text (gray-600)',
    foreground: 'gray-600',
    background: 'white',
    description: 'Secondary text on white background',
  },
  {
    name: 'Muted text (gray-500)',
    foreground: 'gray-500',
    background: 'white',
    description: 'Muted text on white background',
  },

  // Navy background with white text
  {
    name: 'White text on navy',
    foreground: 'white',
    background: 'navy',
    description: 'White text on navy background',
  },

  // Navy background with yellow text
  {
    name: 'Yellow text on navy',
    foreground: 'yellow',
    background: 'navy',
    description: 'Yellow text on navy background (CTA buttons)',
  },

  // Cyan on white (OLD - fails)
  {
    name: 'Cyan text on white (OLD)',
    foreground: 'cyan',
    background: 'white',
    description: 'OLD Cyan accent text on white (FAILS)',
  },

  // Cyan-600 on white (test)
  {
    name: 'Cyan-600 text on white',
    foreground: 'cyan-600',
    background: 'white',
    description: 'Cyan-600 accent text on white',
  },

  // Cyan-700 on white (test)
  {
    name: 'Cyan-700 text on white',
    foreground: 'cyan-700',
    background: 'white',
    description: 'Cyan-700 accent text on white',
  },

  // Cyan-800 on white (test)
  {
    name: 'Cyan-800 text on white',
    foreground: 'cyan-800',
    background: 'white',
    description: 'Cyan-800 accent text on white',
  },

  // Navy text on cyan background
  {
    name: 'Navy text on cyan background',
    foreground: 'navy',
    background: 'cyan',
    description: 'Navy text on cyan button (CTA)',
  },

  // Navy text on cyan-700 background
  {
    name: 'Navy text on cyan-700 background',
    foreground: 'navy',
    background: 'cyan-700',
    description: 'Navy text on cyan-700 button (CTA)',
  },

  // Cyan on navy
  {
    name: 'Cyan text on navy',
    foreground: 'cyan',
    background: 'navy',
    description: 'Cyan accent text on navy',
  },

  // Blue buttons on white
  {
    name: 'White text on blue-600',
    foreground: 'white',
    background: 'blue-600',
    description: 'White text on blue-600 button',
  },
  {
    name: 'White text on blue-700',
    foreground: 'white',
    background: 'blue-700',
    description: 'White text on blue-700 hover state',
  },

  // Blue badges on white
  {
    name: 'Blue-800 text on blue-100',
    foreground: 'blue-800',
    background: 'blue-100',
    description: 'Blue-800 text on blue-100 badge',
  },
  {
    name: 'Blue-600 text on blue-100',
    foreground: 'blue-600',
    background: 'blue-100',
    description: 'Blue-600 text on blue-100 badge',
  },

  // Yellow badges on white
  {
    name: 'Yellow-800 text on yellow-100',
    foreground: 'yellow-800',
    background: 'yellow-100',
    description: 'Yellow-800 text on yellow-100 badge',
  },

  // Yellow badges on white (approximate)
  {
    name: 'Yellow-600 text on yellow-100',
    foreground: 'yellow-600',
    background: 'yellow-100',
    description: 'Yellow-600 text on yellow-100 badge',
  },

  // Gray text on gray backgrounds
  {
    name: 'Gray-400 text on gray-100',
    foreground: 'gray-400',
    background: 'gray-100',
    description: 'Gray-400 text on gray-100 background',
  },
];

function getColorRgb(colorName: string): [number, number, number] {
  if (colorName === 'white') return [255, 255, 255];

  const brandColor = brandColors[colorName as keyof typeof brandColors];
  if (brandColor) return brandColor;

  const grayColor = grayColors[colorName as keyof typeof grayColors];
  if (grayColor) return grayColor;

  throw new Error(`Unknown color: ${colorName}`);
}

function runContrastTest(test: typeof tests[0]): ColorContrast {
  const fg = getColorRgb(test.foreground);
  const bg = getColorRgb(test.background);

  const ratio = contrastRatio(fg, bg);
  const passesAA = ratio >= 4.5;
  const passesAAA = ratio >= 7.0;

  let wcagLevel: 'FAIL' | 'AA' | 'AAA';
  if (passesAAA) {
    wcagLevel = 'AAA';
  } else if (passesAA) {
    wcagLevel = 'AA';
  } else {
    wcagLevel = 'FAIL';
  }

  return {
    foreground: test.foreground,
    background: test.background,
    ratio,
    passesAA,
    passesAAA,
    wcagLevel,
  };
}

console.log('='.repeat(80));
console.log('FEATURE #220: COLOR CONTRAST WCAG AA COMPLIANCE');
console.log('='.repeat(80));
console.log();

console.log('WCAG 2.1 Requirements:');
console.log('  - Level AA: 4.5:1 for normal text, 3:1 for large text');
console.log('  - Level AAA: 7:1 for normal text, 4.5:1 for large text');
console.log();

console.log('-'.repeat(80));
console.log('COLOR CONTRAST TEST RESULTS');
console.log('-'.repeat(80));
console.log();

const results: ColorContrast[] = [];
let passingTests = 0;
let failingTests = 0;

for (const test of tests) {
  const result = runContrastTest(test);
  results.push(result);

  const status = result.passesAA ? '✅ PASS' : '❌ FAIL';
  const levelIcon = result.wcagLevel === 'AAA' ? '🏆' : result.wcagLevel === 'AA' ? '✓' : '✗';

  console.log(`${status} | ${levelIcon} ${result.wcagLevel}`);
  console.log(`    ${test.description}`);
  console.log(`    ${result.foreground} on ${result.background}`);
  console.log(`    Ratio: ${result.ratio.toFixed(2)}:1`);
  console.log();

  if (result.passesAA) {
    passingTests++;
  } else {
    failingTests++;
  }
}

console.log('-'.repeat(80));
console.log('SUMMARY');
console.log('-'.repeat(80));
console.log(`Total Tests: ${tests.length}`);
console.log(`Passing (AA): ${passingTests} ✅`);
console.log(`Failing: ${failingTests} ❌`);
console.log(`Pass Rate: ${((passingTests / tests.length) * 100).toFixed(1)}%`);
console.log();

if (failingTests > 0) {
  console.log('-'.repeat(80));
  console.log('FAILING COMBINATIONS (Need Improvement)');
  console.log('-'.repeat(80));
  console.log();

  for (const result of results) {
    if (!result.passesAA) {
      console.log(`❌ ${result.foreground} on ${result.background}`);
      console.log(`   Ratio: ${result.ratio.toFixed(2)}:1 (Need 4.5:1)`);
      console.log();
    }
  }
}

console.log('='.repeat(80));
if (failingTests === 0) {
  console.log('✅ ALL COLOR COMBINATIONS MEET WCAG AA STANDARDS!');
} else {
  console.log('❌ SOME COLOR COMBINATIONS DO NOT MEET WCAG AA STANDARDS');
  console.log('   Action: Adjust colors to improve contrast ratio');
}
console.log('='.repeat(80));
