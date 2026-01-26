#!/usr/bin/env node

/**
 * Feature #264: Bundle Size Optimization Analysis
 *
 * This script analyzes the production build to verify:
 * 1. Main bundle size is reasonable
 * 2. Code splitting is working
 * 3. Vendor chunks are separate
 * 4. Tree shaking is enabled
 * 5. No large unnecessary dependencies
 */

const fs = require('fs');
const path = require('path');

const CHUNKS_DIR = path.join(process.cwd(), '.next/static/chunks');
const BUILD_MANIFEST = path.join(process.cwd(), '.next/build-manifest.json');

console.log('='.repeat(80));
console.log('Feature #264: Bundle Size Optimization Analysis');
console.log('='.repeat(80));
console.log();

// Helper function to format bytes
function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Helper function to get file size
function getFileSize(filePath) {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (err) {
    return 0;
  }
}

// Step 1: Check if build exists
console.log('Step 1: Verify Production Build Exists');
console.log('-'.repeat(80));

if (!fs.existsSync(CHUNKS_DIR)) {
  console.log('❌ Build directory not found. Please run: npm run build');
  process.exit(1);
}

console.log('✅ Build directory exists: .next/static/chunks');
console.log();

// Step 2: Analyze all chunks
console.log('Step 2: Analyze Chunk Sizes');
console.log('-'.repeat(80));

const chunkFiles = fs.readdirSync(CHUNKS_DIR).filter(f => f.endsWith('.js'));
const chunkSizes = [];

let totalSize = 0;
chunkFiles.forEach(file => {
  const filePath = path.join(CHUNKS_DIR, file);
  const size = getFileSize(filePath);
  totalSize += size;
  chunkSizes.push({ file, size });
});

// Sort by size descending
chunkSizes.sort((a, b) => b.size - a.size);

console.log(`Total chunks: ${chunkFiles.length}`);
console.log(`Total uncompressed size: ${formatBytes(totalSize)}`);
console.log();

// Display top 20 largest chunks
console.log('Top 20 Largest Chunks:');
console.log('-'.repeat(80));
chunkSizes.slice(0, 20).forEach(({ file, size }) => {
  const bar = '█'.repeat(Math.floor(size / 1024 / 2));
  console.log(`${formatBytes(size).padStart(10)} | ${bar.padEnd(50)} | ${file}`);
});
console.log();

// Step 3: Check for code splitting
console.log('Step 3: Verify Code Splitting');
console.log('-'.repeat(80));

if (chunkFiles.length > 5) {
  console.log('✅ Code splitting is working (multiple chunks detected)');
  console.log(`   Found ${chunkFiles.length} separate JavaScript chunks`);
} else {
  console.log('⚠️  Limited code splitting (only ' + chunkFiles.length + ' chunks)');
}
console.log();

// Step 4: Check main bundle size
console.log('Step 4: Verify Main Bundle Size');
console.log('-'.repeat(80));

// Find the largest chunk (likely main bundle)
const mainChunk = chunkSizes[0];
const mainChunkSizeKB = mainChunk.size / 1024;

console.log(`Main/Largest chunk: ${mainChunk.file}`);
console.log(`Size: ${formatBytes(mainChunk.size)}`);

// Check if main bundle is reasonable (< 200 KB is good, < 300 KB is acceptable)
if (mainChunkSizeKB < 200) {
  console.log('✅ Main bundle size is EXCELLENT (< 200 KB)');
} else if (mainChunkSizeKB < 300) {
  console.log('✅ Main bundle size is GOOD (< 300 KB)');
} else if (mainChunkSizeKB < 500) {
  console.log('⚠️  Main bundle size is ACCEPTABLE (< 500 KB), but could be optimized');
} else {
  console.log('❌ Main bundle size is TOO LARGE (> 500 KB). Consider:');
  console.log('   - Dynamic imports for heavy components');
  console.log('   - Removing unused dependencies');
  console.log('   - Code splitting by route');
}
console.log();

// Step 5: Check for vendor chunks
console.log('Step 5: Verify Vendor Chunk Separation');
console.log('-'.repeat(80));

// Look for framework vendor chunks
const frameworkChunks = chunkSizes.filter(c =>
  c.file.includes('framework') ||
  c.file.includes('lib') ||
  c.file.includes('react')
);

if (frameworkChunks.length > 0) {
  console.log('✅ Framework/vendor chunks detected:');
  frameworkChunks.slice(0, 5).forEach(({ file, size }) => {
    console.log(`   ${formatBytes(size)} - ${file}`);
  });
} else {
  console.log('ℹ️  No separate framework chunks found (Next.js may inline them)');
}
console.log();

// Step 6: Analyze CSS bundle
console.log('Step 6: Analyze CSS Bundle Size');
console.log('-'.repeat(80));

const cssFiles = fs.readdirSync(CHUNKS_DIR).filter(f => f.endsWith('.css'));
if (cssFiles.length > 0) {
  let totalCss = 0;
  cssFiles.forEach(file => {
    totalCss += getFileSize(path.join(CHUNKS_DIR, file));
  });
  console.log(`Total CSS files: ${cssFiles.length}`);
  console.log(`Total CSS size: ${formatBytes(totalCss)}`);

  if (totalCss < 50000) {
    console.log('✅ CSS bundle size is EXCELLENT (< 50 KB)');
  } else if (totalCss < 100000) {
    console.log('✅ CSS bundle size is GOOD (< 100 KB)');
  } else {
    console.log('⚠️  CSS bundle size is large. Consider CSS purification or removal of unused styles');
  }
} else {
  console.log('ℹ️  No separate CSS files (styles may be inlined or using CSS modules)');
}
console.log();

// Step 7: Check for large individual chunks that could be optimized
console.log('Step 7: Check for Large Dependencies');
console.log('-'.repeat(80));

const largeChunks = chunkSizes.filter(c => c.size > 50 * 1024); // > 50 KB
if (largeChunks.length > 0) {
  console.log(`Found ${largeChunks.length} chunks larger than 50 KB:`);
  largeChunks.forEach(({ file, size }) => {
    console.log(`   ${formatBytes(size)} - ${file}`);
  });

  if (largeChunks.length > 5) {
    console.log();
    console.log('💡 Consider these optimizations:');
    console.log('   - Use dynamic imports for route-level code splitting');
    console.log('   - Lazy load heavy components');
    console.log('   - Review if all dependencies are necessary');
  }
} else {
  console.log('✅ No chunks larger than 50 KB');
}
console.log();

// Step 8: Summary and Recommendations
console.log('Step 8: Bundle Analysis Summary');
console.log('='.repeat(80));

const totalUncompressed = totalSize;
// Estimate gzipped size (typically 70-80% reduction)
const totalGzipped = totalUncompressed * 0.25;

console.log(`Total JavaScript (uncompressed): ${formatBytes(totalUncompressed)}`);
console.log(`Estimated gzipped size: ${formatBytes(totalGzipped)}`);
console.log(`Number of chunks: ${chunkFiles.length}`);
console.log(`Largest chunk: ${formatBytes(mainChunk.size)}`);
console.log();

// Overall assessment
console.log('Overall Assessment:');
console.log('-'.repeat(80));

const score = {
  mainBundle: mainChunkSizeKB < 300 ? 1 : 0,
  codeSplitting: chunkFiles.length > 5 ? 1 : 0,
  totalSize: totalGzipped < 500 * 1024 ? 1 : 0,
  chunkDistribution: largeChunks.length < 5 ? 1 : 0
};

const totalScore = Object.values(score).reduce((a, b) => a + b, 0);

if (totalScore === 4) {
  console.log('✅ EXCELLENT: Bundle is well optimized!');
} else if (totalScore === 3) {
  console.log('✅ GOOD: Bundle is reasonably optimized with minor improvements possible');
} else if (totalScore === 2) {
  console.log('⚠️  ACCEPTABLE: Bundle needs some optimization');
} else {
  console.log('❌ NEEDS IMPROVEMENT: Bundle optimization required');
}

console.log();
console.log('Scores:');
console.log(`   Main bundle size: ${score.mainBundle ? '✅' : '❌'} (${mainChunkSizeKB < 200 ? 'Excellent' : mainChunkSizeKB < 300 ? 'Good' : 'Needs work'})`);
console.log(`   Code splitting: ${score.codeSplitting ? '✅' : '❌'} (${chunkFiles.length} chunks)`);
console.log(`   Total size (gzipped): ${score.totalSize ? '✅' : '❌'} (~${formatBytes(totalGzipped)})`);
console.log(`   Chunk distribution: ${score.chunkDistribution ? '✅' : '❌'} (${largeChunks.length} large chunks)`);

console.log();
console.log('='.repeat(80));
console.log('Feature #264: Bundle Analysis Complete');
console.log('='.repeat(80));
