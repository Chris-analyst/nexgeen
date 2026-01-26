const fs = require('fs');
const path = require('path');

const filesToFix = [
  'app/candidates/page.tsx',
  'app/candidates/[id]/page.tsx',
  'app/candidates/[id]/not-found.tsx',
  'app/admin/candidates/page.tsx',
  'app/admin/enrollments/page.tsx',
  'app/admin/students/page.tsx',
  'app/admin/cohorts/page.tsx',
  'app/admin/consultations/page.tsx',
  'app/admin/page.tsx',
  'app/admin/orders/page.tsx',
  'app/admin/analytics/page.tsx',
  'app/page.tsx',
  'app/programs/[id]/curriculum-accordion.tsx',
  'app/programs/[id]/not-found.tsx',
  'app/programs/[id]/page.tsx',
  'app/programs/success/page.tsx',
  'app/programs/processing/page.tsx',
  'app/cart/page.tsx',
  'app/lessons/[id]/page.tsx',
  'app/(dashboard)/dashboard/dashboard-client.tsx',
  'app/(dashboard)/terminal.tsx',
  'components/ui/confirm-dialog.tsx',
  'components/import-programs-dialog.tsx',
  'components/cart/cart-icon.tsx',
  'components/ui/toast.tsx',
];

console.log('Fixing transitions to include duration-200 and ease-in-out...\n');

let totalFixes = 0;

filesToFix.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);

  if (!fs.existsSync(fullPath)) {
    console.log(`❌ File not found: ${filePath}`);
    return;
  }

  let content = fs.readFileSync(fullPath, 'utf8');
  const originalContent = content;

  // Fix: transition-colors" -> transition-colors duration-200 ease-in-out"
  content = content.replace(
    /transition-colors"(?!\s+duration)/g,
    'transition-colors duration-200 ease-in-out"'
  );

  // Fix: transition-colors followed by space (not " or className) -> add duration and easing
  content = content.replace(
    /transition-colors(\s+[a-z])/g,
    'transition-colors duration-200 ease-in-out$1'
  );

  // Fix: transition-colors duration-200" -> transition-colors duration-200 ease-in-out"
  content = content.replace(
    /transition-colors duration-200"(?!.*ease-in-out)/g,
    'transition-colors duration-200 ease-in-out"'
  );

  if (content !== originalContent) {
    fs.writeFileSync(fullPath, content, 'utf8');
    totalFixes++;
    console.log(`✅ Fixed: ${filePath}`);
  } else {
    console.log(`ℹ️  Already correct: ${filePath}`);
  }
});

console.log(`\n✨ Total files fixed: ${totalFixes}`);
