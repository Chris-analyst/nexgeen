# Style Guide: Mechanical Engineering Recruitment

This guide defines the visual language and design tokens to reproduce the premium feel of the inspiration site.

## 1. Color Palette

| Name | Role | Variable | Hex |
| :--- | :--- | :--- | :--- |
| **Deep Navy** | Primary Background / Headings | `--color-navy` | `#001A33` |
| **Electric Yellow** | Primary CTA / Accents | `--color-yellow` | `#F8FF00` |
| **Cyan** | Secondary Accents / Icons | `--color-cyan` | `#00E5FF` |
| **Pure White** | Body Backgrounds | `--color-white` | `#FFFFFF` |
| **Off-White** | Section Backgrounds | `--color-gray-light` | `#F7F7F7` |
| **Magenta** | Highlight / Hover state | `--color-magenta` | `#FF00FF` |

## 2. Typography

*   **Font Families:**
    *   **Display:** `Plus Jakarta Sans` or `Outfit` (700 weight for headings).
    *   **Body:** `Inter` or `Roboto` (400 weight for text).
*   **Scale:**
    *   `h1`: 3.5rem (56px) / Bold
    *   `h2`: 2.5rem (40px) / Bold
    *   `h3`: 1.5rem (24px) / Semi-Bold
    *   `p`: 1rem (16px) / Regular (Line height: 1.6)

## 3. Component Styles

### Buttons
*   **Primary:** High-contrast background (Electric Yellow), dark text (Navy), 8px border-radius, subtle shadow.
*   **Secondary:** Ghost style (Navy border, Navy text) or Deep Navy background with Sky Blue text.
*   **Hover Effect:** Scale 1.05 and deepen shadow.

### Cards
*   White background, 12px border-radius, soft shadow (`0 4px 20px rgba(0,0,0,0.05)`).
*   Subtle border on hover (`2px solid var(--color-cyan)`).

## 4. Animations (Framer Motion / AOS)
*   **Fade-In-Up:** `initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 }`
*   **Staggered Children:** Apply a 0.1s delay to items in a list during entrance.
*   **Sticky Header Transition:** Change background opacity from 0 to 1 when `scrollY > 50`.
