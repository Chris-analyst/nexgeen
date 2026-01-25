# Component Guide: Toptal-Style Candidate Card

This guide provides the technical and design specifications for building a high-conversion candidate display card, inspired by [Toptal's Talent List](https://www.toptal.com/developers/full-stack#talent-list).

## 1. Visual Anatomy

### Left Column: The "Person" (25%)
*   **Avatar:** High-quality professional headshot.
    *   *Design Detail:* Square with a bottom-left clipped corner (`clip-path`).
    *   *Interaction:* Dark overlay on hover with "View Profile" text.
*   **Primary CTA:** Large Green button (e.g., `#3c8a2e`) centered below the avatar.
    *   *Label:* "View [Candidate Name]"

### Right Column: The "Expertise" (75%)
1.  **Header Row:**
    *   **Name:** Bold, Deep Blue link.
    *   **Role:** Clear job title (e.g., "Senior Thermal Fluid Engineer").
    *   **Badge:** "Verified Expert in Engineering" (Green Checkmark).
2.  **Meta Row (Light Gray Text):**
    *   Timezone (with color-coded dot for current status).
    *   Location (Country).
    *   Member Since date.
3.  **Bio Section:**
    *   Paragraph summary (approx. 250 characters).
    *   "Show More" inline link for long bios.
4.  **Skills Row (Footer):**
    *   Pill-shaped tags.
    *   Background: `#F2F4F7`, Text: Dark Gray.

---

## 2. Technical Implementation (React/Tailwind)

### Card Container
```tsx
<div className="flex bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
  {/* Left Column */}
  <div className="w-1/4 p-6 flex flex-col items-center border-r border-gray-100">
     {/* Avatar implementation */}
  </div>

  {/* Right Column */}
  <div className="w-3/4 p-6">
     {/* Content implementation */}
  </div>
</div>
```

### Key UI Features to Include:
*   **Trust Signals:** Use the "Verified" badge and "Vetted" terminology to move beyond simple job boards.
*   **Density:** Keep information tight but use enough padding (24px) so it doesn't feel crowded.
*   **Responsiveness:** On mobile, stack the columns (Avatar on top, content below) and center-align elements.

---

## 3. Comparison: Insight Global vs. Toptal
*   **Insight Global:** Best for high-energy layouts and "Service Tier" descriptions.
*   **Toptal:** Best for showing **Individual Talent** with a focus on trust and verification.
*   **Your Hybrid:** Use Insight Global’s energetic color palette (Navy/Yellow) with Toptal’s structured two-column candidate cards.
