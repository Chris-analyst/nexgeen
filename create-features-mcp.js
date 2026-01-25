#!/usr/bin/env node

/**
 * MCP Feature Creation Script
 *
 * This script creates features using the project's MCP tool.
 * Run with: node create-features-mcp.js
 */

const fs = require('fs');
const path = require('path');

// Batch 1: Candidate Modal Enhancements (8 features)
const batch1 = [
  {
    category: 'functional',
    name: 'Candidate modal displays circular avatar with default silhouette',
    description: 'When viewing a candidate profile modal, a circular avatar should be displayed at the top of the header section. If the candidate has no profile photo, a default user silhouette icon should be shown instead. The avatar should be approximately 80px diameter with a subtle border.',
    steps: [
      'Navigate to the candidates browsing page',
      'Click View Profile on any candidate card',
      'Verify that a circular avatar appears in the modal header',
      'For candidates without photos, verify a default user silhouette is displayed',
      'For candidates with photos, verify their profile image is shown in circular format',
      'Verify the avatar has a subtle border and proper sizing'
    ]
  },
  {
    category: 'functional',
    name: 'Candidate modal displays job title under name',
    description: 'The candidate modal should display the candidates job title or specialization directly under their name in the header section. This should be in a lighter weight font than the name.',
    steps: [
      'Open a candidate profile modal',
      'Verify the candidates full name is displayed in bold',
      'Verify the job title/specialization appears directly below the name',
      'Verify the job title font is lighter/smaller than the name font',
      'Check that the field is sourced from the candidate profile data'
    ]
  },
  {
    category: 'functional',
    name: 'Candidate modal displays years of experience with briefcase icon',
    description: 'An Experience & Rate section should be displayed in the candidate modal showing years of experience with a briefcase icon. Example format: 12 years experience.',
    steps: [
      'Open a candidate profile modal',
      'Locate the Experience & Rate section',
      'Verify a briefcase icon is displayed next to the experience text',
      'Verify the format shows X years experience where X is the number',
      'Confirm the experience data is sourced from the candidate profile',
      'Verify the section is positioned after contact information and before the About section'
    ]
  },
  {
    category: 'functional',
    name: 'Candidate modal displays masked phone number',
    description: 'The candidate modal should display the candidates phone number in masked format: ***-***-0102 showing only the last 4 digits.',
    steps: [
      'Open a candidate profile modal',
      'Navigate to the Contact Information section',
      'Verify a phone field is displayed',
      'Verify the phone number is masked showing only last 4 digits in format ***-***-XXXX',
      'Verify the full phone number is NOT visible in the modal',
      'Confirm the masking is applied server-side in the API response'
    ]
  },
  {
    category: 'security',
    name: 'Candidate modal email masking displays partial format',
    description: 'The candidate modal should display email addresses in masked format: m.***@example.com. The first character of the local part should be visible, followed by asterisks, then the full domain.',
    steps: [
      'Open a candidate profile modal',
      'Locate the email field in Contact Information section',
      'Verify the email is partially masked',
      'Verify format shows first character + *** + @ + full domain',
      'Test with multiple email formats to ensure consistent masking',
      'Verify full email is NOT visible in modal HTML or API response'
    ]
  },
  {
    category: 'functional',
    name: 'Candidate modal maintains anonymized name format',
    description: 'The candidate modal should display candidate names in anonymized format: firstname l******* where only the first name and first letter of last name are visible, with asterisks replacing the rest of the last name.',
    steps: [
      'Open a candidate profile modal as a public user or employer',
      'Verify the name is displayed in anonymized format',
      'Verify format shows: first name + space + first letter of last name + asterisks',
      'Verify the full last name is NOT visible',
      'Confirm admin users can see full names if this distinction exists',
      'Test with multiple candidate names to ensure consistent formatting'
    ]
  },
  {
    category: 'style',
    name: 'Candidate modal has proper section layout and spacing',
    description: 'The candidate modal should have a clean vertical layout with properly spaced sections: Header avatar name title badges, Contact Information email phone location icons, Experience & Rate, About, Skills, and Action Buttons.',
    steps: [
      'Open any candidate profile modal',
      'Verify the modal has a white background with rounded corners',
      'Verify the modal is centered on screen with dimmed backdrop',
      'Check that sections are vertically stacked with proper spacing',
      'Verify each section has a clear section title',
      'Confirm the modal is scrollable if content exceeds viewport height',
      'Verify close button X is visible in top-right corner'
    ]
  },
  {
    category: 'functional',
    name: 'Candidate modal action buttons function correctly',
    description: 'The candidate modal should have two action buttons at the bottom: Contact Candidate primary dark background white text and Save to Favorites secondary light background border outline.',
    steps: [
      'Open a candidate profile modal',
      'Locate the action buttons at the bottom of the modal',
      'Verify Contact Candidate button has dark background with white text',
      'Verify Save to Favorites button has light background with border',
      'Click Contact Candidate and verify appropriate action email open or contact form',
      'Click Save to Favorites and verify candidate is added to favorites',
      'Verify buttons provide visual feedback on hover and click'
    ]
  }
];

console.log('='.repeat(60));
console.log('NexGeen Feature Creation Script');
console.log('='.repeat(60));
console.log('');
console.log(`Batch 1: Candidate Modal Enhancements (${batch1.length} features)`);
console.log('');

// Output the JSON that can be used with the MCP tool
console.log('JSON Output for MCP Tool:');
console.log('-'.repeat(60));
console.log(JSON.stringify(batch1, null, 2));
console.log('-'.repeat(60));
console.log('');

console.log('');
console.log('✅ Batch 1 features are ready!');
console.log('');
console.log('To create these features, you need to:');
console.log('1. Copy the JSON output above');
console.log('2. Call your MCP tool: feature_create_bulk');
console.log('3. Pass the JSON as the features parameter');
console.log('');
console.log('Example:');
console.log('  feature_create_bulk(features=[...paste JSON here...])');
console.log('');
