import type { Metadata } from 'next';
import Link from 'next/link';
import { getCalculatorsByCategory } from '@/lib/calculators/registry';
import Breadcrumb from '@/components/layout/Breadcrumb';

export const metadata: Metadata = {
  title: 'Math Calculators — Percentage, Fraction, Statistics & More',
  description: 'Free math calculators for percentage, fraction, statistics, quadratic equations, triangle, area, volume, slope, logarithm, and more.',
  alternates: { canonical: 'https://www.calculator.app/math-calculator' },
  openGraph: {
    title: 'Math Calculators — Percentage, Fraction, Statistics & More',
    description: 'Free math calculators for percentage, fraction, statistics, quadratic equations, triangle, area, volume, slope, and more.',
    type: 'website',
  },
};

export default function MathCalculatorPage() {
  const calcs = getCalculatorsByCategory('math');
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Math Calculators' }]} />
      <h1 className="mb-2">Math Calculators</h1>
      <p className="text-sm text-gray-600 mb-6">
        Free math calculators for algebra, geometry, statistics, number theory, and more. Each calculator shows the formula, step-by-step working, and a clear explanation of the result.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {calcs.map((c) => (
          <Link key={c.id} href={`/${c.id}`} className="block p-3 border border-gray-200 rounded hover:border-green-400 hover:bg-green-50 transition-colors no-underline">
            <div className="text-sm font-semibold text-blue-700">{c.title}</div>
            <div className="text-xs text-gray-500 mt-1 leading-tight">{c.description.slice(0, 80)}…</div>
          </Link>
        ))}
      </div>
      <div className="seo-section">
        <h2>About Math Calculators</h2>
        <p>Our math calculators cover a wide range of topics from basic arithmetic to advanced statistics and geometry. Each tool is designed for students, teachers, engineers, and professionals who need fast, accurate results.</p>
      </div>
    </div>
  );
}
