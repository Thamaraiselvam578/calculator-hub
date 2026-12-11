import type { Metadata } from 'next';
import Link from 'next/link';
import { getCalculatorsByCategory, ALL_CALCULATORS } from '@/lib/calculators/registry';
import Breadcrumb from '@/components/layout/Breadcrumb';

export const metadata: Metadata = {
  title: 'Financial Calculators — Mortgage, Loan, Investment & More',
  description:
    'Free financial calculators for mortgage payments, loan amortization, compound interest, retirement savings, income tax, credit cards, and more.',
  keywords: 'financial calculator, mortgage calculator, loan calculator, investment calculator, retirement calculator',
  alternates: { canonical: 'https://www.calculator.app/financial-calculator' },
  openGraph: {
    title: 'Financial Calculators — Mortgage, Loan, Investment & More',
    description: 'Free financial calculators for mortgage payments, loan amortization, compound interest, retirement savings, and more.',
    type: 'website',
  },
};

export default function FinancialCalculatorPage() {
  const calcs = getCalculatorsByCategory('financial');
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Financial Calculators' }]} />
      <h1 className="mb-2">Financial Calculators</h1>
      <p className="text-sm text-gray-600 mb-6">
        Free calculators for mortgages, loans, investments, taxes, retirement, and all other financial decisions.
        Each calculator includes step-by-step results, formula explanations, and practical guidance.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {calcs.map((c) => (
          <Link
            key={c.id}
            href={`/${c.id}`}
            className="block p-3 border border-gray-200 rounded hover:border-blue-400 hover:bg-blue-50 transition-colors no-underline"
          >
            <div className="text-sm font-semibold text-blue-700">{c.title}</div>
            <div className="text-xs text-gray-500 mt-1 leading-tight">{c.description.slice(0, 80)}…</div>
          </Link>
        ))}
      </div>
      <div className="seo-section">
        <h2>About Financial Calculators</h2>
        <p>Our financial calculators help you make better money decisions by providing accurate, instant calculations for loans, mortgages, investments, and tax planning. Whether you are buying a home, paying down debt, or planning for retirement, these tools give you the numbers you need.</p>
      </div>
    </div>
  );
}
