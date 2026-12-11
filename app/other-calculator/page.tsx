import type { Metadata } from 'next';
import Link from 'next/link';
import { getCalculatorsByCategory } from '@/lib/calculators/registry';
import Breadcrumb from '@/components/layout/Breadcrumb';

export const metadata: Metadata = {
  title: 'Other Calculators — Age, Date, Unit Converter, Concrete & More',
  description: 'Free calculators for age, date difference, unit conversion, concrete volume, fuel cost, electricity cost, password generation, and more.',
  alternates: { canonical: 'https://www.calculator.app/other-calculator' },
  openGraph: {
    title: 'Other Calculators — Age, Date, Unit Converter, Concrete & More',
    description: 'Free calculators for age, date difference, unit conversion, concrete volume, fuel cost, electricity cost, and more.',
    type: 'website',
  },
};

export default function OtherCalculatorPage() {
  const calcs = getCalculatorsByCategory('other');
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Other Calculators' }]} />
      <h1 className="mb-2">Other Calculators</h1>
      <p className="text-sm text-gray-600 mb-6">
        Free everyday calculators for dates, ages, unit conversion, home improvement, utilities, and more.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {calcs.map((c) => (
          <Link key={c.id} href={`/${c.id}`} className="block p-3 border border-gray-200 rounded hover:border-purple-400 hover:bg-purple-50 transition-colors no-underline">
            <div className="text-sm font-semibold text-blue-700">{c.title}</div>
            <div className="text-xs text-gray-500 mt-1 leading-tight">{c.description.slice(0, 80)}…</div>
          </Link>
        ))}
      </div>
      <div className="seo-section">
        <h2>About These Calculators</h2>
        <p>These everyday utility calculators help with dates and time, unit conversions, home improvement estimates, utility costs, and internet tools. All free, no sign-up required.</p>
      </div>
    </div>
  );
}
