# Feature Details: Implementation Specs

Detailed specifications for the key functional areas of the platform.

## 1. Authentication & Training Portal
*   **Entry Point:** `/training/login`
*   **Roles:** 
    *   `Student`: Accesses specialized ME training modules.
    *   `Admin`: Manages content and tracks student progress.
*   **Protection:** Wrap training routes in Middleware to ensure only authorized users access training videos and quizzes.

## 2. Candidate Database (Employer View)
*   **UI Inspired by Toptal:** 
    *   **Two-Column Layout:** Avatar/CTA on the left (25%), Detailed info on the right (75%).
    *   **Verified Expert Badge:** Visual checkmark (Green) indicating "Vetted Mechanical Engineer."
    *   **Interactive Skill Pills:** Clickable tags for specific ME software (AutoCAD, SolidWorks, FEA).
*   **Search Functionality:** 
    *   Keyword search and location filters.
    *   Timezone visibility for remote engineering roles.
*   **Data Masking:** Publicly display the candidate's summary and skills. Mask the name/contact info until the employer "Requests Access" or logs in.
*   **Database Schema (Supabase):**
    ```sql
    create table candidates (
      id uuid primary key default uuid_generate_v4(),
      headline text,
      skills text[],
      experience_years int,
      status text default 'available',
      created_at timestamp with time zone default now()
    );
    ```

## 3. Consultation Booking
*   **Integration:** Use **Calendly** for the booking engine.
*   **UX Pattern:** Use a floating "Book Consultation" button on the Employer page that triggers a centered Modal containing the Calendly iframe.
*   **Fallback:** Below the booking tool, provide a standard **Contact Form** for those who prefer email correspondence.

## 4. Employer Contact Box
*   **Form Fields:**
    1.  Full Name
    2.  Company Name (Required)
    3.  Business Email (Validated)
    4.  Requirement details (Text area)
*   **Submission Action:** Save to Supabase `leads` table and trigger an email notification via SendGrid or Resend.
