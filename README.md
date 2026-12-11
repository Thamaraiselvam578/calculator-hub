# Calculator Hub

A fast, SEO-ready collection of **79 free online calculators** across finance, fitness & health, math, and everyday utilities, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

## Features

- **79 Built-in Calculators** across 4 categories:
  - **Financial (30):** Mortgage, Loan, Compound Interest, Simple Interest, ROI, Margin, DTI, Sales Tax, Credit Card Payoff, Salary, Auto Lease, CD, Present/Future Value, VAT, Tip, Commission, Discount, Net Worth, Break-Even, Profit Margin, Paycheck, Down Payment, Stock Return, Retirement, and more (`/financial-calculator`)
  - **Fitness & Health (13):** BMI, BMR, TDEE, Calorie, Calories Burned, Macros, Body Fat, Ideal Weight, One-Rep Max, Target Heart Rate, Lean Body Mass, Pace, BAC, BSA, Protein, GFR, Water Intake, Due Date, Sleep, Waist-to-Hip, VO2 Max (`/fitness-and-health-calculator`)
  - **Math (19):** Percentage, Statistics, Quadratic Solver, Permutations & Combinations, Z-Score, Triangle, Area, Volume, Pythagorean, Fraction, GCF/LCM, Exponent, Logarithm, Half-Life, Number Base Converter, Random Number Generator, Slope, Scientific Notation, Average, Ratio, Proportion, Modulo (`/math-calculator`)
  - **Other Utilities (17):** Unit Converter, Age, Date, Timezone, GPA, Grade, Concrete, IP Subnet, Square Footage, Fuel Cost, Ohm's Law, Electricity Cost, Wind Chill, Heat Index, Password Generator, Roman Numeral Converter, Bandwidth, Molecular Weight, Base64 Encoder/Decoder, URL Encoder/Decoder, Cooking Conversion (`/other-calculator`)
- **Instant Live Search:** Search across calculator titles, keywords, and descriptions directly from the header.
- **Universal Calculator Engine:** Shared interactive UI (`UniversalCalculator`) backed by typed definitions (`lib/calculators/registry.ts`) and pure formula modules (`lib/formulas/`).
- **Rich Result Output:** Primary result summary, detailed breakdowns, tabular schedules (e.g., amortization), formula explanations, step-by-step usage guides, use cases, and FAQs.
- **Static Generation & SEO:** Pre-rendered calculator routes (`/[slug]` and `/[slug].html`), `WebApplication` & `BreadcrumbList` JSON-LD structured data, dynamic `sitemap.xml`, HTML directory (`/sitemap.html`), and `robots.txt`.

## Tech Stack

- [Next.js](https://nextjs.org/) `16.3.4` (App Router)
- [React](https://react.dev/) `19.2.8`
- [TypeScript](https://www.typescriptlang.org/) `^5`
- [Tailwind CSS](https://tailwindcss.com/) `^4` (`@tailwindcss/postcss`)
- [Lucide React](https://lucide.dev/) for icons
- [Moment.js](https://momentjs.com/) & `moment-timezone` for date/time and timezone calculations

## Project Structure

```text
├── app/
│   ├── [slug]/                        # Dynamic calculator pages & JSON-LD metadata
│   ├── financial-calculator/          # Financial category hub
│   ├── fitness-and-health-calculator/ # Fitness & health category hub
│   ├── math-calculator/               # Math category hub
│   ├── other-calculator/              # Other utilities category hub
│   ├── sitemap.html/                  # Human-readable calculator directory
│   ├── robots.ts                      # robots.txt generator
│   ├── sitemap.ts                     # XML sitemap generator
│   ├── layout.tsx                     # Root layout with Header & Footer
│   └── page.tsx                       # Home page
├── components/
│   ├── calculators/
│   │   └── UniversalCalculator.tsx    # Shared interactive calculator component
│   └── layout/                        # Breadcrumb, Header (with search), Sidebar, Footer
└── lib/
    ├── calculators/
    │   ├── registry.ts                # All 79 calculator definitions & search helpers
    │   └── types.ts                   # TypeScript interfaces for inputs/outputs/defs
    └── formulas/
        ├── finance.ts                 # Financial calculation formulas
        ├── health.ts                  # Health & fitness formulas
        ├── math.ts                    # Mathematical formulas
        └── other.ts                   # Date, unit, engineering & utility formulas
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm (or yarn / pnpm / bun)

### Installation & Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint checks |
