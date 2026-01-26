#!/usr/bin/env node

/**
 * Brand Color Fix Script
 * Replaces non-brand colors with NexGeen brand colors:
 * - Navy: #001A33 (primary)
 * - Electric Yellow: #F8FF00 (secondary)
 * - Cyan: #00E5FF (accent 1)
 * - Magenta: #FF00FF (accent 2)
 */

const fs = require('fs');
const path = require('path');

// Define color replacements
const replacements = [
  // Primary button gradients - replace with Navy
  [/from-blue-600 to-purple-600/g, 'from-[#001A33] to-[#003366]'],
  [/from-blue-700 to-purple-700/g, 'from-[#003366] to-[#001A33]'],
  [/hover:from-blue-700 hover:to-purple-700/g, 'hover:from-[#003366] hover:to-[#001A33]'],
  [/from-blue-500 to-purple-600/g, 'from-[#001A33] to-[#00E5FF]'],
  [/bg-gradient-to-r from-blue-600 to-purple-600/g, 'bg-[#001A33]'],
  [/bg-gradient-to-br from-blue-500 to-purple-600/g, 'bg-gradient-to-br from-[#001A33] to-[#00E5FF]'],

  // Featured badges - replace with Electric Yellow
  [/bg-yellow-400 text-gray-900/g, 'bg-[#F8FF00] text-[#001A33]'],

  // Blue/Purple classes in button styles
  [/text-blue-600/g, 'text-[#00E5FF]'],
  [/text-purple-600/g, 'text-[#FF00FF]'],
  [/bg-blue-600/g, 'bg-[#001A33]'],
  [/bg-purple-600/g, 'bg-[#00E5FF]'],
];

// Files to process (exclude node_modules and .next)
const excludeDirs = ['node_modules', '.next', 'dist', 'build', '.git', 'scripts'];
const includeExtensions = ['.tsx', '.ts', '.jsx', '.js'];

function getAllFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!excludeDirs.includes(file)) {
        getAllFiles(filePath, fileList);
      }
    } else {
      const ext = path.extname(file);
      if (includeExtensions.includes(ext)) {
        fileList.push(filePath);
      }
    }
  });

  return fileList;
}

function processFile(filePath) {
  // Skip this script itself
  if (filePath.includes('fix-brand-colors.js')) {
    return false;
  }

  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  replacements.forEach(([pattern, replacement]) => {
    const newContent = content.replace(pattern, replacement);
    if (newContent !== content) {
      modified = true;
      content = newContent;
    }
  });

  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log(`✓ Updated: ${filePath}`);
    return true;
  }

  return false;
}

// Main execution
console.log('🎨 Fixing Brand Colors Across Codebase...\n');
console.log('Brand Colors:');
console.log('  • Navy: #001A33 (primary)');
console.log('  • Electric Yellow: #F8FF00 (secondary)');
console.log('  • Cyan: #00E5FF (accent 1)');
console.log('  • Magenta: #FF00FF (accent 2)');
console.log('');

const files = getAllFiles(process.cwd());
console.log(`Found ${files.length} files to check...\n`);

let updatedCount = 0;
files.forEach(file => {
  if (processFile(file)) {
    updatedCount++;
  }
});

console.log(`\n✅ Complete! Updated ${updatedCount} files.`);
