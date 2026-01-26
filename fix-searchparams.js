const fs = require('fs');
const path = require('path');

const filesToFix = [
  'app/candidates/page.tsx',
  'app/admin/enrollments/page.tsx',
  'app/admin/candidates/page.tsx',
  'app/auth/reset-password/confirm/page.tsx',
  'app/(login)/login.tsx'
];

filesToFix.forEach(file => {
  const fullPath = path.join('.', file);
  if (!fs.existsSync(fullPath)) {
    console.log(`Skipping ${file} - not found`);
    return;
  }

  let content = fs.readFileSync(fullPath, 'utf-8');

  // Check if already has Suspense
  if (content.includes('<Suspense')) {
    console.log(`Skipping ${file} - already has Suspense`);
    return;
  }

  // Check if uses useSearchParams
  if (!content.includes('useSearchParams()')) {
    console.log(`Skipping ${file} - no useSearchParams found`);
    return;
  }

  console.log(`Fixing ${file}...`);

  // Add Suspense to imports if not present
  if (!content.includes("import { Suspense }")) {
    // Find the imports line and add Suspense
    content = content.replace(
      /import \{ ([\s\S]*?) \} from 'react';/,
      (match, imports) => {
        if (!imports.includes('Suspense')) {
          return `import { ${imports}, Suspense } from 'react';`;
        }
        return match;
      }
    );
  }

  // Find the component name
  const componentMatch = content.match(/export default function (\w+)\(/);
  if (!componentMatch) {
    console.log(`  Could not find component definition`);
    return;
  }

  const componentName = componentMatch[1];
  const contentComponentName = `${componentName}Content`;

  // Rename the main component
  content = content.replace(
    `export default function ${componentName}(`,
    `function ${contentComponentName}(`
  );

  // Find the end of the component (last closing return and parenthesis)
  const lastParenIndex = content.lastIndexOf('  );\n}');
  if (lastParenIndex === -1) {
    console.log(`  Could not find component end`);
    return;
  }

  // Add the wrapper export at the end
  const wrapper = `
export default function ${componentName}() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <${contentComponentName} />
    </Suspense>
  );
}
`;

  content = content.substring(0, lastParenIndex + 5) + wrapper;

  fs.writeFileSync(fullPath, content);
  console.log(`  ✅ Fixed ${file}`);
});

console.log('\n✅ All files fixed!');
