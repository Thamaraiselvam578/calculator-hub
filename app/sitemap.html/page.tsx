import type { Metadata } from 'next';
import Link from 'next/link';
import { ALL_CALCULATORS, getCalculatorsByCategory } from '@/lib/calculators/registry';
import Breadcrumb from '@/components/layout/Breadcrumb';

export const metadata: Metadata = {
  title: 'All Calculators — Complete Sitemap',
  description: `Browse all ${ALL_CALCULATORS.length}+ free online calculators organized by category. Finance, health, math, and everyday calculators.`,
};

const CATEGORIES = [
  { id: 'financial', label: 'Financial Calculators', href: '/financial-calculator' },
  { id: 'fitness', label: 'Fitness & Health Calculators', href: '/fitness-and-health-calculator' },
  { id: 'math', label: 'Math Calculators', href: '/math-calculator' },
  { id: 'other', label: 'Other Calculators', href: '/other-calculator' },
] as const;

export default function SitemapHtmlPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'All Calculators' }]} />
      <h1 className="mb-2">All Calculators</h1>
      <p className="text-sm text-gray-600 mb-6">
        Browse all {ALL_CALCULATORS.length} free online calculators organized by category.
      </p>

      {CATEGORIES.map((cat) => {
        const calcs = getCalculatorsByCategory(cat.id);
        return (
          <section key={cat.id} className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <h2 className="text-base font-bold text-gray-800">{cat.label}</h2>
              <span className="text-xs text-gray-500">({calcs.length} calculators)</span>
              <Link href={cat.href} className="text-xs text-blue-700 hover:underline ml-auto">
                View category →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-y-1.5 gap-x-4">
              {calcs.map((c) => (
                <Link key={c.id} href={`/${c.id}`} className="calc-link text-xs truncate">
                  {c.title}
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
