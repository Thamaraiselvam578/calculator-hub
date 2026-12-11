import type { Metadata } from 'next';
import Link from 'next/link';
import { getCalculatorsByCategory } from '@/lib/calculators/registry';
import Breadcrumb from '@/components/layout/Breadcrumb';

export const metadata: Metadata = {
  title: 'Fitness & Health Calculators — BMI, Calorie, Body Fat & More',
  description: 'Free fitness and health calculators for BMI, calorie needs, body fat percentage, ideal weight, macro nutrients, running pace, and more.',
  alternates: { canonical: 'https://www.calculator.app/fitness-and-health-calculator' },
  openGraph: {
    title: 'Fitness & Health Calculators — BMI, Calorie, Body Fat & More',
    description: 'Free fitness and health calculators for BMI, calorie needs, body fat percentage, ideal weight, macro nutrients, and more.',
    type: 'website',
  },
};

export default function FitnessCalculatorPage() {
  const calcs = getCalculatorsByCategory('fitness');
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Fitness & Health Calculators' }]} />
      <h1 className="mb-2">Fitness &amp; Health Calculators</h1>
      <p className="text-sm text-gray-600 mb-6">
        Free health and fitness calculators based on established scientific formulas. Calculate BMI, daily calorie needs, body fat, macro targets, ideal weight, and more — all with detailed explanations.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {calcs.map((c) => (
          <Link key={c.id} href={`/${c.id}`} className="block p-3 border border-gray-200 rounded hover:border-red-400 hover:bg-red-50 transition-colors no-underline">
            <div className="text-sm font-semibold text-blue-700">{c.title}</div>
            <div className="text-xs text-gray-500 mt-1 leading-tight">{c.description.slice(0, 80)}…</div>
          </Link>
        ))}
      </div>
      <div className="seo-section">
        <h2>About Fitness &amp; Health Calculators</h2>
        <p>Our health calculators use clinically established formulas such as the Mifflin-St Jeor equation for BMR, the WHO BMI scale, and the U.S. Navy body fat method. Results include interpretation guides and actionable recommendations.</p>
        <p className="text-xs text-gray-500 mt-2">These calculators are for informational purposes. Always consult a healthcare professional for medical decisions.</p>
      </div>
    </div>
  );
}
