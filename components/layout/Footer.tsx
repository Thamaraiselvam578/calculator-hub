import Link from 'next/link';
import { Calculator } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  const sections = [
    {
      title: 'Financial Calculators',
      links: [
        { label: 'Mortgage Calculator', href: '/mortgage-calculator' },
        { label: 'Loan Calculator', href: '/loan-calculator' },
        { label: 'Auto Loan Calculator', href: '/auto-loan-calculator' },
        { label: 'Compound Interest', href: '/compound-interest-calculator' },
        { label: 'Investment Calculator', href: '/investment-calculator' },
        { label: 'Retirement Calculator', href: '/retirement-calculator' },
        { label: 'Savings Calculator', href: '/savings-calculator' },
        { label: 'Income Tax Calculator', href: '/income-tax-calculator' },
      ],
    },
    {
      title: 'Fitness & Health',
      links: [
        { label: 'BMI Calculator', href: '/bmi-calculator' },
        { label: 'Calorie Calculator', href: '/calorie-calculator' },
        { label: 'Body Fat Calculator', href: '/body-fat-calculator' },
        { label: 'BMR Calculator', href: '/bmr-calculator' },
        { label: 'Ideal Weight Calculator', href: '/ideal-weight-calculator' },
        { label: 'Macro Calculator', href: '/macro-calculator' },
        { label: 'Pace Calculator', href: '/pace-calculator' },
        { label: 'Protein Calculator', href: '/protein-calculator' },
      ],
    },
    {
      title: 'Math Calculators',
      links: [
        { label: 'Percentage Calculator', href: '/percentage-calculator' },
        { label: 'Statistics Calculator', href: '/statistics-calculator' },
        { label: 'Fraction Calculator', href: '/fraction-calculator' },
        { label: 'Triangle Calculator', href: '/triangle-calculator' },
        { label: 'Quadratic Formula', href: '/quadratic-formula-calculator' },
        { label: 'Random Number Generator', href: '/random-number-generator' },
        { label: 'Z-Score Calculator', href: '/z-score-calculator' },
        { label: 'Slope Calculator', href: '/slope-calculator' },
      ],
    },
    {
      title: 'Other Calculators',
      links: [
        { label: 'Age Calculator', href: '/age-calculator' },
        { label: 'Date Calculator', href: '/date-calculator' },
        { label: 'Unit Converter', href: '/unit-converter' },
        { label: 'Concrete Calculator', href: '/concrete-calculator' },
        { label: 'Password Generator', href: '/password-generator' },
        { label: 'Electricity Calculator', href: '/electricity-calculator' },
        { label: 'Fuel Cost Calculator', href: '/fuel-cost-calculator' },
        { label: 'IP Subnet Calculator', href: '/ip-subnet-calculator' },
      ],
    },
  ];

  return (
    <footer className="border-t border-gray-200 mt-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {sections.map((sec) => (
            <div key={sec.title}>
              <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">{sec.title}</h3>
              <ul className="space-y-1.5">
                {sec.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-xs text-blue-700 hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-gray-600">
            <Calculator size={16} />
            <span className="text-sm font-semibold">Calculator.app</span>
          </div>
          <p className="text-xs text-gray-400 text-center">
            © {year} Calculator.app — Free online calculators for finance, health, math, and more.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <Link href="/sitemap.html" className="hover:underline">All Calculators</Link>
            <span>·</span>
            <Link href="/sitemap.xml" className="hover:underline">Sitemap</Link>
          </div>
        </div>

        <p className="text-xs text-gray-400 text-center mt-4 leading-relaxed">
          All calculators are provided for informational purposes only. Results are estimates and should not be used as the sole basis for financial, medical, or legal decisions. Always consult a qualified professional.
        </p>
      </div>
    </footer>
  );
}
