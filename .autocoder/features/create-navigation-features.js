#!/usr/bin/env node

/**
 * NexGeen Navigation Update Features
 *
 * This script contains 8 features for updating the navigation structure:
 * - Training menu: Direct links to Programs and Courses (no submenus)
 * - Job Seeker menu: Add Training submenu linking to /programs
 * - Mobile navigation: Same structure as desktop
 *
 * Run with: node .autocoder/features/create-navigation-features.js
 */

const navigationFeatures = [
  {
    category: 'navigation',
    name: 'Training menu has direct links to Programs and Courses',
    description: 'The Training menu in the main navigation should contain two direct link items: Programs (linking to /programs) and Courses (linking to /courses). Neither should have submenus or dropdowns.',
    steps: [
      'Navigate to the homepage',
      'Hover over or click the Training menu item',
      'Verify Programs is a direct link (no dropdown/submenu)',
      'Verify Courses is a direct link (no dropdown/submenu)',
      'Click Programs and verify it navigates to /programs',
      'Click Courses and verify it navigates to /courses'
    ]
  },
  {
    category: 'navigation',
    name: 'Training menu removes Self-Paced and Instructor-Led submenus',
    description: 'The Training menu should NOT contain Self-Paced or Instructor-Led as submenu items under Programs. Programs should be a standalone direct link item.',
    steps: [
      'Navigate to the homepage',
      'Access the Training menu',
      'Verify Programs has no arrow/indicator for dropdown',
      'Verify Self-Paced is NOT present as a submenu',
      'Verify Instructor-Led is NOT present as a submenu',
      'Confirm Programs is clickable as a direct link'
    ]
  },
  {
    category: 'navigation',
    name: 'Job Seeker menu contains Training submenu item',
    description: 'The Job Seeker menu in the main navigation should include Training as one of its submenu items. This Training item should link directly to /programs page.',
    steps: [
      'Navigate to the homepage',
      'Hover over or click the Job Seeker menu item',
      'Verify Training appears in the submenu list',
      'Click on Training submenu item',
      'Verify it navigates to /programs page',
      'Verify other Job Seeker items (Job Board, Browse Candidates, Become a Candidate) are still present'
    ]
  },
  {
    category: 'navigation',
    name: 'Job Seeker menu preserves all existing submenu items',
    description: 'The Job Seeker menu should continue to display all its existing items: Training (new), Job Board, Browse Candidates, and Become a Candidate. All items should be functional and link to their respective pages.',
    steps: [
      'Navigate to the homepage',
      'Access the Job Seeker menu',
      'Verify Training submenu item is present',
      'Verify Job Board submenu item is present and functional',
      'Verify Browse Candidates submenu item is present and functional',
      'Verify Become a Candidate submenu item is present and functional',
      'Click each item and verify correct navigation'
    ]
  },
  {
    category: 'navigation',
    name: 'Mobile navigation has same Training menu structure',
    description: 'The mobile hamburger menu should have the same Training menu structure as desktop: Training expands to show Programs and Courses as direct links without submenus.',
    steps: [
      'Open the site on mobile viewport (width < 640px)',
      'Tap the hamburger menu icon',
      'Tap on Training menu item',
      'Verify Programs appears as a direct link (no nested submenus)',
      'Verify Courses appears as a direct link (no nested submenus)',
      'Tap Programs and verify navigation to /programs',
      'Tap Courses and verify navigation to /courses'
    ]
  },
  {
    category: 'navigation',
    name: 'Mobile navigation has same Job Seeker menu structure',
    description: 'The mobile hamburger menu should have the same Job Seeker menu structure as desktop: Job Seeker expands to show Training, Job Board, Browse Candidates, and Become a Candidate.',
    steps: [
      'Open the site on mobile viewport (width < 640px)',
      'Tap the hamburger menu icon',
      'Tap on Job Seeker menu item',
      'Verify Training submenu item is present',
      'Verify Job Board submenu item is present',
      'Verify Browse Candidates submenu item is present',
      'Verify Become a Candidate submenu item is present',
      'Tap each item and verify correct page navigation'
    ]
  },
  {
    category: 'style',
    name: 'Navigation active state highlighting works correctly',
    description: 'When a user is on a page (like /programs or /courses), the corresponding navigation item should show an active/selected state with proper styling (color, underline, or background highlight).',
    steps: [
      'Navigate to /programs page',
      'Verify Training or Programs menu item shows active state',
      'Navigate to /courses page',
      'Verify Courses menu item shows active state',
      'Navigate to /candidates page',
      'Verify Job Seeker or Browse Candidates shows active state',
      'Verify active state styling is visually distinct from inactive items'
    ]
  },
  {
    category: 'style',
    name: 'Navigation menu is responsive across all breakpoints',
    description: 'The navigation should work properly and look good across all breakpoints: mobile (<640px), tablet (640-1024px), and desktop (>1024px). Menus should be accessible and properly spaced.',
    steps: [
      'View navigation on desktop (>1024px)',
      'Verify Training and Job Seeker menus are accessible',
      'Verify dropdown/submenu functionality works smoothly',
      'Resize to tablet (640-1024px)',
      'Verify menus adapt properly and remain functional',
      'Resize to mobile (<640px)',
      'Verify hamburger menu appears and works',
      'Verify all menu items are accessible and properly sized',
      'Test touch interactions on mobile viewport'
    ]
  }
];

console.log('='.repeat(70));
console.log('NexGeen Navigation Update Features');
console.log('='.repeat(70));
console.log('');
console.log(`Total Features: ${navigationFeatures.length}`);
console.log('');
console.log('Features Overview:');
console.log('-'.repeat(70));
navigationFeatures.forEach((feature, index) => {
  console.log(`${index + 1}. [${feature.category}] ${feature.name}`);
});
console.log('-'.repeat(70));
console.log('');
console.log('✅ Features are ready to be created!');
console.log('');
console.log('JSON Output for MCP Tool:');
console.log('='.repeat(70));
console.log(JSON.stringify(navigationFeatures, null, 2));
console.log('='.repeat(70));

module.exports = navigationFeatures;
