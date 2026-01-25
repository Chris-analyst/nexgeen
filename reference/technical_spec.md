# Technical Specifications

Technical stack, architectural patterns, and setup guide for the Mechanical Engineering platform.

## 1. Core Tech Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | `Next.js 14+` (App Router) | Native React Server Components for speed and SEO optimization. |
| **Styling** | `Tailwind CSS` | Rapid development of the energy-focused design system. |
| **Animation** | `Framer Motion` | Fluid, professional scroll and entrance animations. |
| **Auth** | `Clerk` | Easiest for managing a multi-role (Employer/Student) training portal. |
| **Database** | `neondb` (PostgreSQL) | Robust handling of candidate profiles and training progress data. |
| **Deployment** | `Vercel` | Seamless integration with Next.js, hosting, and CI/CD. |

## 2. Shared Architecture
*   **Monolithic structure:** Use the Next.js `app/` directory for both marketing pages and the protected portal.
*   **Component Strategy:** Shared `components/ui/` folder for base elements (Buttons, Inputs, Cards) to ensure style consistency.
*   **State Management:** Use `React Context` or `Zustand` for simple UI state (e.g., sidebars, modal states).

## 3. Implementation Workflow

### Step 1: Initialize
```bash
npx create-next-app@latest ./ --tailwind --eslint --typescript --src-dir
```

### Step 2: Configure Theme
Update `tailwind.config.ts` with the custom Navy and Yellow color palette defined in the [Style Guide](file:///Users/chrisnjonjo/Documents/Coding%20Projects/recruiting%20assets/reference/style_guide.md).

### Step 3: Install Core Libraries
```bash
npm install framer-motion @clerk/nextjs lucide-react @supabase/supabase-js
```
