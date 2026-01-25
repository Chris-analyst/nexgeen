# NexGeen - New Features Specification
## Project Expansion Additions (86 New Features)

**Date:** 2026-01-25
**Total New Features:** 86
**Status:** Ready for Implementation

---

## TABLE OF CONTENTS
1. [Candidate Modal Enhancements (8 features)](#batch-1-candidate-modal-enhancements)
2. [Course Modal System (30 features)](#batch-2-course-modal-system)
3. [Course Page (20 features)](#batch-3-course-page)
4. [Programs Page Toggle (8 features)](#batch-4-programs-page-toggle)
5. [Navigation with Dropdowns (12 features)](#batch-5-navigation-with-dropdowns)
6. [Logo & Favicon (4 features)](#batch-6-logo--favicon)
7. [Employers Page Enhancement (5 features)](#batch-7-employers-page-enhancement)

---

## BATCH 1: CANDIDATE MODAL ENHANCEMENTS (8 features)

### 1. Candidate modal displays circular avatar with default silhouette
- **Category:** functional
- **Description:** When viewing a candidate profile modal, a circular avatar should be displayed at the top of the header section. If the candidate has no profile photo, a default user silhouette icon should be shown instead. The avatar should be approximately 80px diameter with a subtle border.
- **Steps:**
  1. Navigate to the candidates browsing page
  2. Click 'View Profile' on any candidate card
  3. Verify that a circular avatar appears in the modal header
  4. For candidates without photos, verify a default user silhouette is displayed
  5. For candidates with photos, verify their profile image is shown in circular format
  6. Verify the avatar has a subtle border and proper sizing

### 2. Candidate modal displays job title under name
- **Category:** functional
- **Description:** The candidate modal should display the candidate's job title or specialization directly under their name in the header section. This should be in a lighter weight font than the name. For example: 'FEA Analysis' or 'Mechanical Engineer'.
- **Steps:**
  1. Open a candidate profile modal
  2. Verify the candidate's full name is displayed in bold
  3. Verify the job title/specialization appears directly below the name
  4. Verify the job title font is lighter/smaller than the name font
  5. Check that the field is sourced from the candidate profile data

### 3. Candidate modal displays years of experience with briefcase icon
- **Category:** functional
- **Description:** An 'Experience & Rate' section should be displayed in the candidate modal showing years of experience with a briefcase icon. Example format: '12 years experience'. This section allows for future extensibility for hourly rates.
- **Steps:**
  1. Open a candidate profile modal
  2. Locate the 'Experience & Rate' section
  3. Verify a briefcase icon is displayed next to the experience text
  4. Verify the format shows 'X years experience' where X is the number
  5. Confirm the experience data is sourced from the candidate profile
  6. Verify the section is positioned after contact information and before the About section

### 4. Candidate modal displays masked phone number
- **Category:** functional
- **Description:** The candidate modal should display the candidate's phone number in masked format: '***-***-0102' (showing only the last 4 digits). This protects privacy while allowing employers to verify the candidate has a phone number.
- **Steps:**
  1. Open a candidate profile modal
  2. Navigate to the Contact Information section
  3. Verify a phone field is displayed
  4. Verify the phone number is masked showing only last 4 digits in format ***-***-XXXX
  5. Verify the full phone number is NOT visible in the modal
  6. Confirm the masking is applied server-side in the API response

### 5. Candidate modal email masking displays partial format
- **Category:** security
- **Description:** The candidate modal should display email addresses in masked format: 'm.***@example.com'. The first character of the local part should be visible, followed by asterisks, then the full domain. Example: 'j***@gmail.com'.
- **Steps:**
  1. Open a candidate profile modal
  2. Locate the email field in Contact Information section
  3. Verify the email is partially masked
  4. Verify format shows first character + *** + @ + full domain
  5. Test with multiple email formats to ensure consistent masking
  6. Verify full email is NOT visible in modal HTML or API response

### 6. Candidate modal maintains anonymized name format
- **Category:** functional
- **Description:** The candidate modal should display candidate names in anonymized format: 'firstname l*******' where only the first name and first letter of last name are visible, with asterisks replacing the rest of the last name. Example: 'Marcus W*******'.
- **Steps:**
  1. Open a candidate profile modal as a public user or employer
  2. Verify the name is displayed in anonymized format
  3. Verify format shows: first name + space + first letter of last name + asterisks
  4. Verify the full last name is NOT visible
  5. Confirm admin users can see full names (if this distinction exists)
  6. Test with multiple candidate names to ensure consistent formatting

### 7. Candidate modal has proper section layout and spacing
- **Category:** style
- **Description:** The candidate modal should have a clean vertical layout with properly spaced sections: Header (avatar, name, title, badges), Contact Information (email, phone, location icons), Experience & Rate, About, Skills, and Action Buttons. Each section should have consistent padding (16-20px) and separation.
- **Steps:**
  1. Open any candidate profile modal
  2. Verify the modal has a white background with rounded corners
  3. Verify the modal is centered on screen with dimmed backdrop
  4. Check that sections are vertically stacked with proper spacing
  5. Verify each section has a clear section title
  6. Confirm the modal is scrollable if content exceeds viewport height
  7. Verify close button (X) is visible in top-right corner

### 8. Candidate modal action buttons function correctly
- **Category:** functional
- **Description:** The candidate modal should have two action buttons at the bottom: 'Contact Candidate' (primary, dark background, white text) and 'Save to Favorites' (secondary, light background, border outline). Both buttons should trigger their respective actions and provide user feedback.
- **Steps:**
  1. Open a candidate profile modal
  2. Locate the action buttons at the bottom of the modal
  3. Verify 'Contact Candidate' button has dark background with white text
  4. Verify 'Save to Favorites' button has light background with border
  5. Click 'Contact Candidate' and verify appropriate action (email open or contact form)
  6. Click 'Save to Favorites' and verify candidate is added to favorites
  7. Verify buttons provide visual feedback on hover and click

---

## BATCH 2: COURSE MODAL SYSTEM (30 features)

### 9-14. Modal Container & Header (6 features)

### 9. Course modal container displays centered overlay with backdrop
- **Category:** functional
- **Description:** When clicking 'View Course' on a course card, a modal should appear as a centered overlay on the screen with a semi-transparent black backdrop. The modal should be approximately 600px wide and 80% of viewport height, with white background and rounded corners.
- **Steps:**
  1. Navigate to the courses browsing page
  2. Click 'View Course' button on any course card
  3. Verify a modal appears centered on screen
  4. Verify the backdrop dims the page behind the modal
  5. Verify the modal has white background with rounded corners
  6. Verify the modal is responsive and adapts to mobile screens

### 10. Course modal header displays course title prominently
- **Category:** functional
- **Description:** The course modal header should display the course title in a large bold font (24px, 700 weight). The title should be the most prominent element in the modal header section.
- **Steps:**
  1. Open any course details modal
  2. Verify the course title is displayed at the top of the modal
  3. Verify the title font is large and bold (24px, 700 weight)
  4. Verify the title is the most prominent element in the header
  5. Check that long titles wrap properly without breaking layout

### 11. Course modal displays category and level badges
- **Category:** functional
- **Description:** The course modal header should display badges showing course attributes such as Beginner/Advanced, category (CAD, FEA Analysis), and other relevant tags. Badges should be small colored tags (12px, 500 weight) with appropriate background colors.
- **Steps:**
  1. Open a course details modal
  2. Locate the badges section below the course title
  3. Verify a level badge is displayed (e.g., 'Beginner' in green)
  4. Verify a category badge is displayed (e.g., 'CAD' in blue)
  5. Verify badges have appropriate colors and contrast
  6. Check that multiple badges are displayed horizontally with proper spacing

### 12. Course modal displays pricing with discount information
- **Category:** functional
- **Description:** The course modal should display the course price prominently with large bold font (32px, 700 weight). If a discount is available, the original price should be shown with strikethrough (18px, 400 weight) and a discount badge should indicate the percentage off (e.g., '50% OFF').
- **Steps:**
  1. Open a course details modal
  2. Locate the pricing section in the header
  3. Verify the current price is displayed in large bold font
  4. Verify the price format includes currency symbol (e.g., $99.99)
  5. If discount exists, verify original price is shown with strikethrough
  6. Verify discount badge shows percentage off in a bright color (like red)

### 13. Course modal shows course description paragraph
- **Category:** functional
- **Description:** The course modal should display a course description paragraph that provides an overview of what the course covers. This should be a multi-line text section with proper formatting and readability.
- **Steps:**
  1. Open a course details modal
  2. Locate the course description section
  3. Verify a description paragraph is displayed
  4. Verify the text is properly formatted and readable
  5. Check that long descriptions wrap appropriately
  6. Verify the description is sourced from the course data

### 14. Course modal displays course metadata details
- **Category:** functional
- **Description:** The course modal should display key course metadata including level (Beginner/Intermediate/Advanced), category (CAD & Design, FEA & Analysis), duration (e.g., 2h 30m), language (e.g., English), and certificate availability (Yes/No).
- **Steps:**
  1. Open a course details modal
  2. Locate the course details section
  3. Verify level badge is displayed
  4. Verify category is shown
  5. Verify duration is displayed in hours and minutes
  6. Verify language is displayed
  7. Verify certificate availability is indicated with a badge

### 15-20. Course Content & Display (6 features)

### 15. Course modal displays instructor avatar without detailed info
- **Category:** functional
- **Description:** The course modal should display an instructor avatar (circular image, approximately 80px diameter). NO detailed instructor information (name, credentials) should be displayed, only the avatar image as specified.
- **Steps:**
  1. Open a course details modal
  2. Locate the instructor section
  3. Verify a circular avatar is displayed
  4. Verify the avatar is approximately 80px diameter
  5. Verify NO instructor name or credentials are displayed
  6. Verify the avatar has a subtle border

### 16. Course modal shows curriculum with modules
- **Category:** functional
- **Description:** The course modal should display a curriculum section showing course modules. Each module should be displayed as a card with the module title and lesson count. Modules should be expandable or show lesson lists.
- **Steps:**
  1. Open a course details modal
  2. Locate the 'Course Content' or 'Curriculum' section
  3. Verify modules are displayed as cards
  4. Verify each module shows a title (e.g., 'Module 1: CAD Fundamentals')
  5. Verify each module shows lesson count (e.g., '5 lessons')
  6. Verify modules can be expanded to show lessons or lessons are listed below

### 17. Course modal displays lesson list within modules
- **Category:** functional
- **Description:** When a module is expanded or by default, the course modal should display individual lessons within each module. Each lesson should show the lesson title, duration (e.g., 15 min), and content type icon (video/quiz/assignment).
- **Steps:**
  1. Open a course details modal
  2. Expand a module or view the lesson list
  3. Verify individual lessons are displayed
  4. Verify each lesson shows a title
  5. Verify each lesson shows duration in minutes
  6. Verify each lesson has an icon indicating content type (video/quiz/etc.)

### 18. Course modal shows "What You Will Learn" section
- **Category:** functional
- **Description:** The course modal should include a "What You Will Learn" section with bullet points highlighting key learning outcomes. Each bullet point should have a checkmark icon and be formatted for easy scanning.
- **Steps:**
  1. Open a course details modal
  2. Locate the "What You Will Learn" section
  3. Verify the section has a clear heading
  4. Verify learning outcomes are displayed as bullet points
  5. Verify each bullet point has a checkmark icon
  6. Verify the content is easy to scan and read

### 19. Course modal displays course duration and language badges
- **Category:** functional
- **Description:** The course modal should display badges for course duration (e.g., '2h 30m') and language (e.g., 'English') in the metadata section. These badges help users quickly identify course format.
- **Steps:**
  1. Open a course details modal
  2. Locate the course metadata section
  3. Verify duration badge is displayed with proper formatting
  4. Verify language badge is displayed
  5. Verify badges are color-coded consistently
  6. Verify badges are positioned for easy visibility

### 20. Course modal shows certificate availability badge
- **Category:** functional
- **Description:** The course modal should display a badge indicating whether a certificate is available upon completion (Yes/No). This badge should be prominently displayed in the course metadata section.
- **Steps:**
  1. Open a course details modal
  2. Locate the course metadata section
  3. Verify certificate availability badge is displayed
  4. Verify badge shows 'Yes' or 'No' clearly
  5. Verify badge color indicates availability (green for yes, gray for no)
  6. Verify badge is positioned near other metadata badges

### 21-26. Enrollment & Interaction (6 features)

### 21. Course modal has "Enroll Now" button as primary CTA
- **Category:** functional
- **Description:** The course modal footer should have a prominent "Enroll Now" button as the primary call-to-action. The button should be large (18px, 700 weight) with a prominent color (e.g., blue) and clear text.
- **Steps:**
  1. Open a course details modal
  2. Locate the action buttons at the bottom of the modal
  3. Verify "Enroll Now" button is displayed
  4. Verify the button is large and prominent
  5. Verify the button has a prominent background color
  6. Verify the button text is clear and actionable

### 22. Course modal close button functions correctly
- **Category:** functional
- **Description:** The course modal should have a close button (X) in the top-right corner. Clicking the close button should close the modal and return the user to the course browsing page.
- **Steps:**
  1. Open a course details modal
  2. Locate the close button (X) in the top-right corner
  3. Click the close button
  4. Verify the modal closes
  5. Verify the user returns to the course browsing page
  6. Verify the backdrop is removed after closing

### 23. Course modal closes on backdrop click
- **Category:** functional
- **Description:** Clicking outside the course modal on the dimmed backdrop should close the modal and return the user to the course browsing page. This provides an intuitive way to dismiss the modal.
- **Steps:**
  1. Open a course details modal
  2. Click on the dimmed backdrop outside the modal
  3. Verify the modal closes
  4. Verify the user returns to the course browsing page
  5. Verify this works consistently across different screen sizes

### 24. Course modal is responsive on mobile devices
- **Category:** functional
- **Description:** The course modal should be fully responsive on mobile devices. On small screens, the modal should take up most of the viewport width with smaller margins, and the layout should adapt to a single column for better readability.
- **Steps:**
  1. Open a course details modal on a mobile device or resize browser to mobile width
  2. Verify the modal adapts to mobile screen width
  3. Verify the modal takes up most of the viewport width
  4. Verify the layout is single column and easy to read
  5. Verify all content is accessible without horizontal scrolling

### 25. Course modal "Enroll Now" button triggers enrollment flow
- **Category:** functional
- **Description:** Clicking the "Enroll Now" button in the course modal should trigger the course enrollment flow. If the user is not logged in, they should be redirected to login. If logged in, they should proceed to payment/enrollment.
- **Steps:**
  1. Open a course details modal
  2. Click the "Enroll Now" button
  3. If not logged in, verify redirect to login page
  4. If logged in, verify enrollment/payment flow begins
  5. Verify the modal closes after clicking Enroll Now
  6. Verify course data is properly passed to enrollment flow

### 26. Course modal preserves scroll position when closed
- **Category:** functional
- **Description:** When closing the course modal (via X button, backdrop click, or Enroll button), the user should be returned to their previous scroll position on the course browsing page.
- **Steps:**
  1. Navigate to the courses page
  2. Scroll down to a middle section of the page
  3. Click "View Course" on a course card
  4. Close the modal using any method (X, backdrop, or Enroll)
  5. Verify the page returns to the previous scroll position
  6. Verify this works consistently across different closing methods

### 27-32. Styling & Animations (6 features)

### 27. Course modal has proper vertical spacing and layout
- **Category:** style
- **Description:** The course modal should have a clean vertical layout with consistent spacing between sections. Each section should have 16-20px padding and be clearly separated. The modal should be scrollable if content exceeds viewport height.
- **Steps:**
  1. Open any course details modal
  2. Verify sections are vertically stacked with proper spacing
  3. Verify each section has consistent padding (16-20px)
  4. Verify section titles are clear and descriptive
  5. Verify the modal is scrollable if content is long
  6. Verify the layout is clean and not cluttered

### 28. Course modal has smooth open animation
- **Category:** style
- **Description:** When opening, the course modal should have a smooth fade-in and scale-up animation (approximately 150-200ms duration). The animation should be subtle and enhance the user experience.
- **Steps:**
  1. Navigate to the courses page
  2. Click "View Course" on a course card
  3. Observe the modal open animation
  4. Verify the animation is smooth (fade + scale)
  5. Verify animation duration is approximately 150-200ms
  6. Verify animation is not jarring or too slow

### 29. Course modal has smooth close animation
- **Category:** style
- **Description:** When closing, the course modal should have a smooth fade-out and scale-down animation (approximately 150-200ms duration). The animation should match the open animation for consistency.
- **Steps:**
  1. Open a course details modal
  2. Close the modal using any method (X, backdrop, or button)
  3. Observe the modal close animation
  4. Verify the animation is smooth (fade + scale down)
  5. Verify animation duration is approximately 150-200ms
  6. Verify animation matches the open animation style

### 30. Course modal uses consistent color scheme
- **Category:** style
- **Description:** The course modal should use colors consistent with the brand design system. Primary actions should use brand colors, badges should be color-coded by type, and text should have proper contrast for readability.
- **Steps:**
  1. Open a course details modal
  2. Verify primary buttons use brand colors (Navy #001A33)
  3. Verify badges are color-coded appropriately (Beginner=green, CAD=blue)
  4. Verify text has proper contrast for readability
  5. Verify pricing uses clear, prominent styling
  6. Verify colors are consistent across the entire modal

### 31-38. Additional Modal Features (8 features)

### 31. Course modal displays course thumbnail/preview image
- **Category:** functional
- **Description:** The course modal should display a thumbnail or preview image at the top of the content section. This image should represent the course content and be properly sized.
- **Steps:**
  1. Open a course details modal
  2. Verify a thumbnail/preview image is displayed
  3. Verify the image is properly sized and positioned
  4. Verify the image has a consistent aspect ratio
  5. Verify the image has alt text for accessibility
  6. Verify the image loads without errors

### 32. Course modal shows number of students enrolled
- **Category:** functional
- **Description:** The course modal should display the number of students currently enrolled in the course. This helps social proof and course popularity.
- **Steps:**
  1. Open a course details modal
  2. Locate the student count display
  3. Verify the number is displayed (e.g., "1,234 students enrolled")
  4. Verify the count is accurate
  5. Verify the display is positioned prominently
  6. Verify the count updates dynamically

### 33. Course modal displays course rating (if available)
- **Category:** functional
- **Description:** If a course has ratings, the modal should display the average rating (e.g., 4.5/5) with star icons and the number of reviews. This helps users assess course quality.
- **Steps:**
  1. Open a course details modal that has ratings
  2. Verify the rating is displayed (e.g., "4.5/5")
  3. Verify star icons match the numerical rating
  4. Verify the number of reviews is shown (e.g., "(120 reviews)")
  5. Verify the rating is prominently displayed
  6. Verify unrated courses don't show broken rating UI

### 34. Course modal has "Add to Wishlist" button
- **Category:** functional
- **Description:** The course modal should have a secondary "Add to Wishlist" button alongside the "Enroll Now" button. This allows users to save courses for later without enrolling immediately.
- **Steps:**
  1. Open a course details modal
  2. Verify "Add to Wishlist" button is displayed
  3. Verify the button is secondary (less prominent than Enroll Now)
  4. Click the button and verify course is added to wishlist
  5. Verify button text changes to "Saved" or shows checkmark
  6. Verify clicking again removes from wishlist

### 35. Course modal displays course prerequisites (if any)
- **Category:** functional
- **Description:** If a course has prerequisites, the modal should display them clearly. This helps users understand if they're ready for the course content.
- **Steps:**
  1. Open a course details modal that has prerequisites
  2. Verify prerequisites section is displayed
  3. Verify prerequisite courses or requirements are listed
  4. Verify each prerequisite is a clickable link (if applicable)
  5. Verify the section is clearly labeled
  6. Verify courses without prerequisites don't show empty section

### 36. Course modal shows last updated date
- **Category:** functional
- **Description:** The course modal should display the date the course was last updated. This helps users understand how current the course content is.
- **Steps:**
  1. Open a course details modal
  2. Verify the last updated date is displayed
  3. Verify the date format is clear (e.g., "Last updated: Jan 2026")
  4. Verify the date is accurate
  5. Verify the date is positioned in a metadata section
  6. Verify recently updated courses show accurate dates

### 37. Course modal has keyboard navigation support
- **Category:** functional
- **Description:** The course modal should support keyboard navigation for accessibility. Users should be able to close the modal with Escape key and navigate content with Tab key.
- **Steps:**
  1. Open a course details modal
  2. Press Escape key and verify modal closes
  3. Press Tab key and verify focus moves through interactive elements
  4. Verify focus trap keeps focus within modal
  5. Verify Enter key triggers focused buttons
  6. Verify keyboard navigation works consistently

### 38. Course modal displays related courses section
- **Category:** functional
- **Description:** The course modal should display a "Related Courses" section at the bottom showing 3-4 similar courses. Each related course should be a clickable card that opens its own modal.
- **Steps:**
  1. Open a course details modal
  2. Scroll to the bottom of the modal
  3. Verify "Related Courses" section is displayed
  4. Verify 3-4 related course cards are shown
  5. Click a related course and verify its modal opens
  6. Verify related courses are actually relevant (same category/level)

---

## BATCH 3: COURSE PAGE (20 features)

### Navigation & Layout (3 features)

### 39. Courses page route exists at /courses
- **Category:** navigation
- **Description:** A courses browsing page should exist at the /courses route. This page should display a catalog of individual courses available for enrollment, separate from the programs page.
- **Steps:**
  1. Navigate to /courses in the browser
  2. Verify the page loads without errors
  3. Verify the page displays a course catalog
  4. Verify the page is distinct from the /programs page
  5. Verify the page has proper meta tags and title
  6. Verify the page is accessible from navigation

### 40. Courses page has hero section with title
- **Category:** style
- **Description:** The courses page should have a hero section at the top with a clear title (e.g., "Browse Courses") and optionally a subtitle describing the course catalog.
- **Steps:**
  1. Navigate to /courses page
  2. Verify hero section is displayed at the top
  3. Verify the title is clear and prominent
  4. Verify subtitle (if present) describes the course catalog
  5. Verify hero section has proper styling
  6. Verify hero section is responsive on mobile

### 41. Courses page has responsive grid layout
- **Category:** style
- **Description:** The courses page should display course cards in a responsive grid layout. On desktop, show 3-4 cards per row. On tablet, show 2-3 cards per row. On mobile, show 1 card per row.
- **Steps:**
  1. Navigate to /courses page on desktop
  2. Verify 3-4 course cards are displayed per row
  3. Resize browser to tablet width
  4. Verify 2-3 course cards are displayed per row
  5. Resize browser to mobile width
  6. Verify 1 course card is displayed per row

### Course Cards (10 features)

### 42. Courses page displays course cards in grid layout
- **Category:** functional
- **Description:** The courses page should display individual courses as cards in a responsive grid layout. Each card should show key course information including title, thumbnail, category badges, pricing, and a 'View Course' button.
- **Steps:**
  1. Navigate to the /courses page
  2. Verify course cards are displayed in a grid layout
  3. Verify each card shows a course thumbnail
  4. Verify each card shows a course title
  5. Verify each card shows category or level badges
  6. Verify each card shows pricing information
  7. Verify each card has a 'View Course' button

### 43. Course card displays thumbnail image
- **Category:** functional
- **Description:** Each course card on the courses page should display a thumbnail image representing the course. The thumbnail should be responsive and properly sized within the card layout.
- **Steps:**
  1. Navigate to the /courses page
  2. View any course card
  3. Verify a thumbnail image is displayed
  4. Verify the thumbnail is properly sized and responsive
  5. Verify the thumbnail has a consistent aspect ratio across cards
  6. Verify alt text is present for accessibility

### 44. Course card displays course title and description
- **Category:** functional
- **Description:** Each course card should display the course title prominently and a brief description excerpt. The title should be bold and the description should provide a preview of course content.
- **Steps:**
  1. Navigate to the /courses page
  2. View any course card
  3. Verify the course title is displayed prominently
  4. Verify a brief description excerpt is shown
  5. Verify the title is bold and larger than description text
  6. Verify the description text is truncated if too long with an ellipsis

### 45. Course card displays category and level badges
- **Category:** functional
- **Description:** Each course card should display badges showing the course category (e.g., CAD & Design) and level (e.g., Beginner). Badges should be color-coded for quick visual identification.
- **Steps:**
  1. Navigate to the /courses page
  2. View any course card
  3. Verify category badge is displayed
  4. Verify level badge is displayed
  5. Verify badges have different colors for visual distinction
  6. Verify badges are positioned consistently across cards

### 46. Course card displays pricing information
- **Category:** functional
- **Description:** Each course card should display the course price prominently. If a discount is available, both the original price (strikethrough) and discounted price should be shown.
- **Steps:**
  1. Navigate to the /courses page
  2. View any course card
  3. Verify the course price is displayed
  4. Verify the price is prominent and easy to read
  5. If discounted, verify original price is shown with strikethrough
  6. Verify currency symbol is displayed

### 47. Course card has "View Course" button that opens modal
- **Category:** functional
- **Description:** Each course card should have a 'View Course' button that opens the course details modal. Clicking the button should NOT navigate to a new page but should open the modal overlay.
- **Steps:**
  1. Navigate to the /courses page
  2. Click the 'View Course' button on any course card
  3. Verify a modal opens showing course details
  4. Verify the page does NOT navigate to a new URL
  5. Verify the modal displays comprehensive course information
  6. Verify the modal can be closed to return to the course listing

### 48. Course card displays duration and student count
- **Category:** functional
- **Description:** Each course card should display quick metadata: course duration (e.g., "2h 30m") and number of students enrolled (e.g., "1.2k students"). This helps users quickly assess course scope.
- **Steps:**
  1. Navigate to the /courses page
  2. View any course card
  3. Verify duration is displayed (e.g., "2h 30m")
  4. Verify student count is displayed (e.g., "1.2k students")
  5. Verify this metadata is positioned consistently
  6. Verify the formatting is clear and easy to read

### 49. Course card displays rating stars (if rated)
- **Category:** functional
- **Description:** If a course has ratings, the course card should display star rating icons (e.g., 4.5 stars) prominently. Unrated courses should not display broken rating UI.
- **Steps:**
  1. Navigate to the /courses page
  2. View a course card that has ratings
  3. Verify star rating icons are displayed
  4. Verify the number of stars matches the rating
  5. View an unrated course card
  6. Verify unrated courses don't show broken or empty rating UI

### 50. Course card has hover effects
- **Category:** style
- **Description:** When hovering over a course card, the card should have subtle visual effects to indicate interactivity. This could include a slight lift (transform: scale), shadow increase, or border color change.
- **Steps:**
  1. Navigate to the /courses page
  2. Hover over any course card
  3. Verify the card has a visual effect (scale, shadow, or border change)
  4. Verify the effect is subtle and not jarring
  5. Verify the effect animates smoothly
  6. Verify the effect stops when hover ends

### 51. Course card is accessible via keyboard
- **Category:** functional
- **Description:** Course cards should be accessible via keyboard navigation. Users should be able to tab to cards and press Enter to open the course modal.
- **Steps:**
  1. Navigate to the /courses page
  2. Press Tab to navigate to course cards
  3. Verify focus indicator is visible on cards
  4. Press Enter when a card is focused
  5. Verify the course modal opens
  6. Verify keyboard navigation works consistently

### Search & Filtering (5 features)

### 52. Courses page has search functionality
- **Category:** functional
- **Description:** The courses page should have a search bar that allows users to search for courses by title or description. The search should filter the displayed course cards in real-time as the user types.
- **Steps:**
  1. Navigate to the /courses page
  2. Locate the search bar
  3. Type a course title or keyword in the search bar
  4. Verify the course cards filter to show matching results
  5. Verify the search is case-insensitive
  6. Verify clearing the search shows all courses again

### 53. Courses page has category filter dropdown
- **Category:** functional
- **Description:** The courses page should have a category filter dropdown that allows users to filter courses by category such as CAD & Design, FEA & Analysis, Certifications. Selecting a category should show only courses in that category.
- **Steps:**
  1. Navigate to the /courses page
  2. Locate the category filter dropdown
  3. Select a category (e.g., CAD & Design)
  4. Verify only courses in that category are displayed
  5. Verify the number of filtered courses is shown
  6. Verify selecting "All Categories" shows all courses

### 54. Courses page has level filter options
- **Category:** functional
- **Description:** The courses page should have level filter options (Beginner, Intermediate, Advanced) that allow users to filter courses by difficulty level. Selecting a level should show only courses at that level.
- **Steps:**
  1. Navigate to the /courses page
  2. Locate the level filter options
  3. Select a level (e.g., Beginner)
  4. Verify only courses at that level are displayed
  5. Verify multiple levels can be selected if applicable
  6. Verify clearing filters shows all courses

### 55. Courses page filters can be combined
- **Category:** functional
- **Description:** Users should be able to combine multiple filters (e.g., category + level + search) to narrow down results. Filters should work together logically.
- **Steps:**
  1. Navigate to the /courses page
  2. Select a category filter (e.g., CAD & Design)
  3. Select a level filter (e.g., Beginner)
  4. Type in the search bar
  5. Verify results match ALL applied filters
  6. Verify clearing one filter still applies others

### 56. Courses page shows "No results" message when filters match nothing
- **Category:** functional
- **Description:** When filters/search result in no matching courses, a friendly "No results found" message should be displayed with suggestions to adjust filters.
- **Steps:**
  1. Navigate to the /courses page
  2. Apply filters that result in no matches
  3. Verify "No results found" message is displayed
  4. Verify message is friendly and helpful
  5. Verify suggestions to adjust filters are shown
  6. Verify clearing filters shows courses again

### Pagination & Performance (2 features)

### 57. Courses page has pagination for large catalogs
- **Category:** functional
- **Description:** If there are many courses, the page should have pagination (e.g., 12 courses per page). Users should be able to navigate between pages using pagination controls.
- **Steps:**
  1. Navigate to the /courses page with many courses
  2. Verify pagination controls are displayed at the bottom
  3. Click page 2 and verify new courses load
  4. Verify URL updates with page parameter
  5. Verify previous/next buttons work correctly
  6. Verify page indicator shows current page

### 58. Courses page loads quickly with lazy loading
- **Category:** functional
- **Description:** Course card images should use lazy loading to improve initial page load performance. Images should load as the user scrolls down the page.
- **Steps:**
  1. Navigate to the /courses page
  2. Verify the page loads quickly
  3. Scroll down the page
  4. Verify images load as they come into view
  5. Verify no broken image icons appear
  6. Verify lazy loading doesn't cause layout shifts

---

## BATCH 4: PROGRAMS PAGE TOGGLE (8 features)

### Toggle Component (3 features)

### 59. Programs page has Self-Paced / Instructor-Led toggle switch
- **Category:** functional
- **Description:** The programs page should have a toggle switch that allows users to switch between Self-Paced and Instructor-Led program views. The toggle should be prominently displayed near the top of the page.
- **Steps:**
  1. Navigate to the /programs page
  2. Verify the toggle switch is displayed
  3. Verify the toggle has two options: "Self-Paced" and "Instructor-Led"
  4. Verify one option is selected by default
  5. Verify the toggle is styled distinctly (pill or switch design)
  6. Verify the toggle is positioned prominently

### 60. Toggle switch changes displayed pricing
- **Category:** functional
- **Description:** When toggling between Self-Paced and Instructor-Led, the program pricing should update to reflect the selected format. Self-Paced price and Instructor-Led price are different for each program.
- **Steps:**
  1. Navigate to the /programs page
  2. Note the pricing displayed on program cards
  3. Click the toggle to switch to the other format
  4. Verify pricing updates on all program cards
  5. Verify the new pricing matches the selected format
  6. Toggle back and verify pricing returns to original values

### 61. Toggle switch has smooth animation
- **Category:** style
- **Description:** The toggle switch should have a smooth animation when switching between Self-Paced and Instructor-Led. The animation should be visually appealing and provide clear feedback.
- **Steps:**
  1. Navigate to the /programs page
  2. Click the toggle switch
  3. Observe the animation between states
  4. Verify the animation is smooth (not abrupt)
  5. Verify the animation duration is appropriate (200-300ms)
  6. Verify the active state is clearly indicated

### Pricing Display (3 features)

### 62. Program card displays Self-Paced price when selected
- **Category:** functional
- **Description:** When Self-Paced is selected in the toggle, each program card should display the Self-Paced pricing. This should be the default pricing shown on page load.
- **Steps:**
  1. Navigate to the /programs page
  2. Verify Self-Paced is the default selection (or Instructor-Led if specified)
  3. Check that displayed pricing matches Self-Paced prices
  4. Verify pricing is formatted correctly (e.g., "$397.42")
  5. Verify currency symbol is displayed
  6. Verify pricing is prominent on each card

### 63. Program card displays Instructor-Led price when selected
- **Category:** functional
- **Description:** When Instructor-Led is selected in the toggle, each program card should display the Instructor-Led pricing. This is typically higher than Self-Paced pricing.
- **Steps:**
  1. Navigate to the /programs page
  2. Click the toggle to select Instructor-Led
  3. Verify all program cards update their pricing
  4. Verify new pricing matches Instructor-Led prices
  5. Verify pricing is higher than Self-Paced (where applicable)
  6. Verify pricing formatting remains consistent

### 64. Price difference is visually indicated
- **Category:** style
- **Description:** When switching between Self-Paced and Instructor-Led, the price change should be visually apparent. Consider using a subtle animation or color change to draw attention to the price update.
- **Steps:**
  1. Navigate to the /programs page
  2. Toggle between Self-Paced and Instructor-Led
  3. Observe the price on a program card
  4. Verify price change is visually apparent
  5. Verify there's a subtle animation or highlight on price change
  6. Verify the visual indication is not distracting

### Program Details (2 features)

### 65. Program card indicates which format is selected
- **Category:** functional
- **Description:** Each program card should indicate which pricing format is currently being displayed (Self-Paced or Instructor-Led). This could be a small badge or text indicator.
- **Steps:**
  1. Navigate to the /programs page
  2. Look at any program card
  3. Verify the card indicates which format is displayed
  4. Toggle to the other format
  5. Verify the indicator updates on all cards
  6. Verify the indicator is clear and unambiguous

### 66. Program purchase flow uses selected format pricing
- **Category:** functional
- **Description:** When a user clicks to purchase/enroll in a program, the pricing used should match the currently selected format (Self-Paced or Instructor-Led) from the toggle.
- **Steps:**
  1. Navigate to the /programs page
  2. Select Self-Paced format
  3. Click purchase/enroll on a program
  4. Verify the checkout uses Self-Paced pricing
  5. Go back, select Instructor-Led format
  6. Click purchase/enroll and verify it uses Instructor-Led pricing

---

## BATCH 5: NAVIGATION WITH DROPDOWNS (12 features)

### Main Navigation Structure (3 features)

### 67. Main navigation bar exists with logo and menu items
- **Category:** navigation
- **Description:** The site should have a consistent navigation bar across all pages. The navigation should include the logo on the left and menu items (Home, Job Seekers, For Employers, Programs) on the right.
- **Steps:**
  1. Navigate to any page on the site
  2. Verify the navigation bar is displayed at the top
  3. Verify the logo is displayed on the left
  4. Verify menu items are displayed: Home, Job Seekers, For Employers, Programs
  5. Verify the navigation is sticky or fixed at the top
  6. Verify the navigation is responsive on mobile

### 68. Navigation has "Login" and "Sign Up" buttons
- **Category:** navigation
- **Description:** The navigation bar should include "Login" and "Sign Up" buttons on the right side. These should be clearly visible and styled as call-to-action buttons.
- **Steps:**
  1. View the navigation bar
  2. Verify "Login" button is displayed
  3. Verify "Sign Up" button is displayed
  4. Verify both buttons are positioned on the right side of navigation
  5. Verify buttons are clearly visible and styled appropriately
  6. If logged in, verify buttons are replaced with user menu/profile

### 69. Navigation is responsive with mobile hamburger menu
- **Category:** navigation
- **Description:** On mobile devices, the navigation should collapse into a hamburger menu icon. Clicking the icon should open a mobile menu with all navigation items.
- **Steps:**
  1. Resize browser to mobile width
  2. Verify navigation collapses to hamburger icon
  3. Click the hamburger icon
  4. Verify mobile menu opens with all navigation items
  5. Verify menu items are stacked vertically
  6. Verify clicking outside or clicking X closes the menu

### Job Seekers Dropdown (5 features)

### 70. Job Seekers menu item has hover dropdown
- **Category:** navigation
- **Description:** The "Job Seekers" navigation item should show a dropdown menu on hover. The dropdown should contain sub-items: Job Board, Become a Candidate, and Training.
- **Steps:**
  1. Navigate to any page with the navigation
  2. Hover over the "Job Seekers" menu item
  3. Verify a dropdown menu appears
  4. Verify the dropdown contains: Job Board, Become a Candidate, Training
  5. Verify the dropdown appears smoothly
  6. Verify the dropdown positioning is correct (doesn't go off-screen)

### 71. Job Seekers dropdown has "Job Board" link
- **Category:** navigation
- **Description:** The Job Seekers dropdown should have a "Job Board" link that navigates to the job board page (or candidates browsing page).
- **Steps:**
  1. Hover over "Job Seekers" in the navigation
  2. Verify "Job Board" is listed in the dropdown
  3. Click "Job Board"
  4. Verify the page navigates to the job board/candidates page
  5. Verify the link is properly styled
  6. Verify the link has appropriate hover effect

### 72. Job Seekers dropdown has "Become a Candidate" link
- **Category:** navigation
- **Description:** The Job Seekers dropdown should have a "Become a Candidate" link that navigates to the candidate profile creation or placement landing page.
- **Steps:**
  1. Hover over "Job Seekers" in the navigation
  2. Verify "Become a Candidate" is listed in the dropdown
  3. Click "Become a Candidate"
  4. Verify the page navigates to the placement/candidate creation page
  5. Verify the link is properly styled
  6. Verify the link has appropriate hover effect

### 73. Job Seekers dropdown has "Training" with submenu
- **Category:** navigation
- **Description:** The Job Seekers dropdown should have a "Training" item that shows a submenu on hover. The submenu should contain "Programs" and "Courses" links.
- **Steps:**
  1. Hover over "Job Seekers" in the navigation
  2. Hover over "Training" in the dropdown
  3. Verify a submenu appears with: Programs, Courses
  4. Verify the submenu positioning is correct
  5. Verify the submenu appears smoothly
  6. Verify the submenu doesn't overlap other content

### 74. Training submenu has "Programs" and "Courses" links
- **Category:** navigation
- **Description:** The Training submenu should have two links: "Programs" (navigates to /programs) and "Courses" (navigates to /courses). Both should be functional and properly styled.
- **Steps:**
  1. Hover over "Job Seekers" then "Training"
  2. Verify "Programs" link is displayed
  3. Click "Programs" and verify navigation to /programs
  4. Go back, hover over "Training" again
  5. Verify "Courses" link is displayed
  6. Click "Courses" and verify navigation to /courses

### Dropdown Behavior (4 features)

### 75. Dropdowns have smooth fade-in animation
- **Category:** style
- **Description:** When hovering over menu items with dropdowns, the dropdown should appear with a smooth fade-in and slide-down animation. The animation should be subtle and professional.
- **Steps:**
  1. Hover over "Job Seekers" in the navigation
  2. Observe the dropdown animation
  3. Verify the dropdown fades in smoothly
  4. Verify the animation includes a subtle slide-down
  5. Verify animation duration is appropriate (200-300ms)
  6. Verify animation is consistent across all dropdowns

### 76. Dropdowns close when clicking outside
- **Category:** functional
- **Description:** If a dropdown is open and the user clicks outside of it (on the page content or another navigation item), the dropdown should close. This is standard dropdown behavior.
- **Steps:**
  1. Hover over "Job Seekers" to open the dropdown
  2. Click on the page content (outside the dropdown)
  3. Verify the dropdown closes
  4. Repeat the test with the Training submenu
  5. Verify clicking other nav items closes current dropdown
  6. Verify this behavior is consistent

### 77. Dropdowns have proper z-index layering
- **Category:** style
- **Description:** Dropdown menus should appear above all page content with proper z-index. They should not be obscured by other elements or go behind page content.
- **Steps:**
  1. Open a page with various content elements
  2. Hover over "Job Seekers" to open dropdown
  3. Verify the dropdown appears above all content
  4. Verify no content overlaps the dropdown
  5. Verify the dropdown is fully visible
  6. Test on multiple pages to ensure consistency

### 78. Dropdowns are keyboard accessible
- **Category:** functional
- **Description:** Users should be able to navigate dropdowns using keyboard (Tab, Enter, Arrow keys). Focus should be trapped in the dropdown when it's open.
- **Steps:**
  1. Press Tab to navigate to "Job Seekers" menu item
  2. Press Enter or Arrow Down to open dropdown
  3. Verify dropdown opens
  4. Use Arrow keys to navigate dropdown items
  5. Press Enter on a dropdown item and verify navigation
  6. Press Escape to close dropdown

---

## BATCH 6: LOGO & FAVICON (4 features)

### Logo Implementation (2 features)

### 79. Logo file exists in /public directory
- **Category:** functional
- **Description:** The logo file (logo_nobg.png) should be copied from /reference/assets/ to the /public/ directory so it can be served by the application.
- **Steps:**
  1. Check that /public/logo_nobg.png exists
  2. Verify the file is a valid PNG image
  3. Verify the file has transparent background (no bg)
  4. Verify the file size is reasonable (under 500KB)
  5. Verify the image dimensions are appropriate
  6. Verify the file is accessible at /logo_nobg.png URL

### 80. Logo is displayed in navigation bar
- **Category:** functional
- **Description:** The logo should be displayed in the navigation bar on the left side. The logo should link to the home page when clicked.
- **Steps:**
  1. Navigate to any page on the site
  2. Verify the logo is visible in the navigation bar
  3. Verify the logo is positioned on the left side
  4. Verify the logo is properly sized (not too large or small)
  5. Click the logo and verify it navigates to home page (/)
  6. Verify the logo looks good on both desktop and mobile

### Favicon Implementation (2 features)

### 81. Favicon file exists in /public directory
- **Category:** functional
- **Description:** The favicon file (favicon_nobg.png) should be copied from /reference/assets/ to the /public/ directory so it can be used as the browser tab icon.
- **Steps:**
  1. Check that /public/favicon_nobg.png exists
  2. Verify the file is a valid PNG image
  3. Verify the file has transparent background
  4. Verify the file size is small (under 100KB)
  5. Verify the image dimensions are appropriate for favicon (typically 32x32 or 16x16)
  6. Verify the file is accessible at /favicon_nobg.png URL

### 82. Favicon is linked in app layout
- **Category:** functional
- **Description:** The favicon should be linked in the app layout (app/layout.tsx) so it appears in the browser tab. The link should use the /favicon_nobg.png path.
- **Steps:**
  1. View the page source or inspect the head
  2. Verify a favicon link tag exists
  3. Verify the link points to /favicon_nobg.png
  4. Open the site in a browser
  5. Verify the favicon appears in the browser tab
  6. Verify the favicon looks clear and recognizable

---

## BATCH 7: EMPLOYERS PAGE ENHANCEMENT (5 features)

### Third CTA Button (2 features)

### 83. Employers page has "Contact Us" CTA button
- **Category:** functional
- **Description:** The employers page hero section should have a third CTA button labeled "Contact Us" alongside "Book Consultation" and "View Candidates". This button should scroll to the contact form at the bottom of the page.
- **Steps:**
  1. Navigate to the /employers page
  2. Verify the hero section has 3 CTA buttons
  3. Verify "Contact Us" button is displayed
  4. Click "Contact Us" button
  5. Verify the page smoothly scrolls to the contact form
  6. Verify the scroll positioning is correct (form is visible)

### 84. "Contact Us" button has appropriate styling
- **Category:** style
- **Description:** The "Contact Us" button should be styled as a tertiary CTA (less prominent than the other two buttons). It should have outline or ghost button styling.
- **Steps:**
  1. Navigate to the /employers page
  2. Compare the three CTA buttons
  3. Verify "Contact Us" has tertiary styling (outline or ghost)
  4. Verify the button is still clearly clickable
  5. Verify button has appropriate hover effect
  6. Verify button is visually balanced with other CTAs

### Contact Form (3 features)

### 85. Employers page has contact form at bottom
- **Category:** functional
- **Description:** The employers page should have a contact form at the bottom with fields: Company Name (required), Contact Person (required), Email (required), Phone (optional), and Hiring Requirements (textarea).
- **Steps:**
  1. Navigate to the /employers page
  2. Scroll to the bottom of the page
  3. Verify a contact form is displayed
  4. Verify all required fields are present: Company Name, Contact Person, Email
  5. Verify optional fields: Phone
  6. Verify Hiring Requirements textarea is present

### 86. Contact form has validation and submission
- **Category:** functional
- **Description:** The contact form should validate required fields, show appropriate error messages, and successfully submit the form. After submission, a success message should be displayed.
- **Steps:**
  1. Try submitting the form with empty required fields
  2. Verify validation errors are shown for required fields
  3. Fill out all required fields with valid data
  4. Submit the form
  5. Verify a success message is displayed
  6. Verify the success message mentions response time (e.g., "We'll get back to you within 24 hours")

---

## SUMMARY

**Total New Features: 86**

- **Batch 1: Candidate Modal Enhancements** - 8 features
- **Batch 2: Course Modal System** - 30 features
- **Batch 3: Course Page** - 20 features
- **Batch 4: Programs Page Toggle** - 8 features
- **Batch 5: Navigation with Dropdowns** - 12 features
- **Batch 6: Logo & Favicon** - 4 features
- **Batch 7: Employers Page Enhancement** - 5 features

All features are ready for implementation. Features are organized by category (functional, style, security, navigation) and include detailed steps for verification.
