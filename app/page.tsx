import Link from 'next/link';
import type { Metadata } from 'next';
import { ALL_CALCULATORS, getCalculatorsByCategory } from '@/lib/calculators/registry';
import { Calculator, TrendingUp, Heart, BookOpen, Settings } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Online Calculators — Finance, Health, Math & More',
  description:
    'Free, accurate online calculators for mortgage, BMI, compound interest, percentage, loan payments, calorie counting, and 200+ more calculations. No login required.',
};

const POPULAR_CALCS = [
  { id: 'mortgage-calculator', label: 'Mortgage Calculator', desc: 'Monthly payment & amortization' },
  { id: 'bmi-calculator', label: 'BMI Calculator', desc: 'Body Mass Index calculator' },
  { id: 'compound-interest-calculator', label: 'Compound Interest', desc: 'Investment growth projector' },
  { id: 'percentage-calculator', label: 'Percentage Calculator', desc: '4 types of percent problems' },
  { id: 'calorie-calculator', label: 'Calorie Calculator', desc: 'Daily calorie & TDEE needs' },
  { id: 'loan-calculator', label: 'Loan Calculator', desc: 'Monthly payment calculator' },
  { id: 'age-calculator', label: 'Age Calculator', desc: 'Exact age from birthdate' },
  { id: 'date-calculator', label: 'Date Calculator', desc: 'Days between any two dates' },
  { id: 'salary-calculator', label: 'Salary Calculator', desc: 'Hourly to annual converter' },
  { id: 'statistics-calculator', label: 'Statistics Calculator', desc: 'Mean, median, std dev' },
  { id: 'retirement-calculator', label: 'Retirement Calculator', desc: 'Nest egg projector' },
  { id: 'password-generator', label: 'Password Generator', desc: 'Secure random passwords' },
];

const CATEGORIES = [
  {
    label: 'Financial Calculators',
    href: '/financial-calculator',
    icon: TrendingUp,
    color: '#0066cc',
    desc: 'Mortgage, loan, investment, tax, retirement, credit card, and more.',
    count: getCalculatorsByCategory('financial').length,
  },
  {
    label: 'Fitness & Health',
    href: '/fitness-and-health-calculator',
    icon: Heart,
    color: '#cc0000',
    desc: 'BMI, calorie, macro, body fat, ideal weight, pace, and more.',
    count: getCalculatorsByCategory('fitness').length,
  },
  {
    label: 'Math Calculators',
    href: '/math-calculator',
    icon: BookOpen,
    color: '#006600',
    desc: 'Percentage, fraction, statistics, geometry, algebra, and more.',
    count: getCalculatorsByCategory('math').length,
  },
  {
    label: 'Other Calculators',
    href: '/other-calculator',
    icon: Settings,
    color: '#660099',
    desc: 'Date, age, unit converter, concrete, fuel cost, and more.',
    count: getCalculatorsByCategory('other').length,
  },
];

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <section className="text-center mb-10 pb-8 border-b border-gray-200">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          Free Online Calculators
        </h1>
        <p className="text-base text-gray-600 max-w-2xl mx-auto">
          Accurate, easy-to-use calculators for finance, health, math, and everyday life.
          Over {ALL_CALCULATORS.length} free calculators with step-by-step explanations.
        </p>
      </section>

      {/* Categories */}
      <section className="mb-10">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Calculator Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link key={cat.href} href={cat.href} className="category-card no-underline">
              <div className="flex items-center gap-2 mb-2">
                <cat.icon size={18} style={{ color: cat.color }} />
                <span className="font-bold text-gray-800 text-sm">{cat.label}</span>
              </div>
              <p className="text-xs text-gray-500 mb-2">{cat.desc}</p>
              <span className="text-xs font-semibold text-blue-700">{cat.count} calculators →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Calculators */}
      <section className="mb-10">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Most Popular Calculators</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {POPULAR_CALCS.map((c) => (
            <Link
              key={c.id}
              href={`/${c.id}`}
              className="block p-3 border border-gray-200 rounded hover:border-blue-400 hover:bg-blue-50 transition-colors no-underline"
            >
              <div className="flex items-start gap-2">
                <Calculator size={14} className="text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-blue-700">{c.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{c.desc}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* All calculators by category */}
      {(['financial', 'fitness', 'math', 'other'] as const).map((cat) => {
        const calcs = getCalculatorsByCategory(cat).slice(0, 12);
        const catLabel = cat === 'fitness' ? 'Fitness & Health' : cat.charAt(0).toUpperCase() + cat.slice(1);
        const catHref = `/${cat === 'fitness' ? 'fitness-and-health' : cat}-calculator`;
        return (
          <section key={cat} className="mb-8 pb-8 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-gray-800">{catLabel} Calculators</h2>
              <Link href={catHref} className="text-xs text-blue-700 hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {calcs.map((c) => (
                <Link
                  key={c.id}
                  href={`/${c.id}`}
                  className="calc-link text-xs py-1"
                >
                  {c.title}
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      {/* SEO text */}
      <section className="seo-section">
        <h2>About Our Online Calculators</h2>
        <p>
          Calculator.app provides free, accurate online calculators across finance, health, math, and
          everyday calculations. Every calculator includes step-by-step results, formula explanations,
          practical examples, and guidance on how to interpret results.
        </p>
        <h3 className="text-sm font-bold text-gray-700 mb-2">Popular Uses</h3>
        <ul>
          <li>Calculate monthly mortgage payments with full amortization schedules</li>
          <li>Determine healthy BMI and ideal body weight ranges</li>
          <li>Project investment growth with compound interest</li>
          <li>Estimate federal income tax and take-home pay</li>
          <li>Convert between units of measurement</li>
          <li>Solve algebra, geometry, and statistics problems</li>
        </ul>
        <p className="mt-3 text-xs text-gray-500">
          All calculators are free to use and require no account or sign-up. Results are provided for
          informational purposes only. Consult qualified professionals for financial, medical, or legal advice.
        </p>
      </section>
    </div>
  );
}
