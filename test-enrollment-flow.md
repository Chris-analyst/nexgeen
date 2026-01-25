# Feature #66: Enrollment Record Persists After Payment

## Test Plan

This document outlines the testing steps for verifying that enrollment records are created and persist after Stripe payment.

## Prerequisites

1. Database has test program: "Full-Stack Web Development" (ID: f82ee741-6e00-4ce6-9243-a15cebd43653)
2. Stripe has test product (prod_TrEB4XxdkIN07u) and price (price_1StViuPJEvpHpmA9bbqrkrJ3)
3. Test user exists: testuser11@nexgeen.test

## Test Steps

### Step 1: Login as Student
- Navigate to /sign-in
- Enter email: testuser11@nexgeen.test
- Enter password: [existing password]
- Submit form
- Verify redirect to /dashboard

### Step 2: Browse Programs
- Navigate to /programs
- Verify program "Full-Stack Web Development" is displayed
- Verify price: $299.00
- Verify "Enroll Now" button is visible

### Step 3: Initiate Checkout
- Click "Enroll Now" button
- Verify redirect to Stripe checkout
- (In test mode, we'll simulate the webhook)

### Step 4: Simulate Stripe Payment Success
- Create a test checkout session via Stripe API
- Simulate the webhook: checkout.session.completed
- Verify enrollment record created in database

### Step 5: Verify Enrollment Persistence
- Query database for enrollment record
- Verify status is 'active'
- Verify progressPercentage is 0
- Verify enrolledAt timestamp is set

### Step 6: Logout and Login
- Logout from current session
- Login again with same credentials
- Navigate to /dashboard
- Verify enrolled program appears in list

## Expected Results

✅ User can login successfully
✅ Programs page displays available programs
✅ Checkout redirects to Stripe
✅ Webhook creates enrollment record
✅ Enrollment record persists in database
✅ Enrolled program appears in dashboard after re-login

## Database Verification

After test, run:
```bash
npx tsx lib/verify-feature-66.ts
```

Should show:
- 1 program exists
- 1 enrollment exists
- Enrollment has correct user_id, program_id, status='active'
