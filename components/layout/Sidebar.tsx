import Link from 'next/link';
import { CalculatorDefinition } from '@/lib/calculators/types';
import { getCalculatorsByCategory } from '@/lib/calculators/registry';

interface SidebarProps {
  currentId?: string;
  category: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  financial: 'Financial Calculators',
  fitness: 'Fitness & Health',
  math: 'Math Calculators',
  other: 'Other Calculators',
};

const POPULAR = [
  { id: 'mortgage-calculator', label: 'Mortgage Calculator' },
  { id: 'bmi-calculator', label: 'BMI Calculator' },
  { id: 'compound-interest-calculator', label: 'Compound Interest' },
  { id: 'percentage-calculator', label: 'Percentage Calculator' },
  { id: 'calorie-calculator', label: 'Calorie Calculator' },
  { id: 'loan-calculator', label: 'Loan Calculator' },
  { id: 'age-calculator', label: 'Age Calculator' },
  { id: 'date-calculator', label: 'Date Calculator' },
];

export default function Sidebar({ currentId, category }: SidebarProps) {
  const catCalcs = getCalculatorsByCategory(category).slice(0, 20);

  return (
    <aside className="text-sm">
      {/* Popular */}
      <div className="calc-card mb-4">
        <div className="section-header">Popular Calculators</div>
        <div className="px-3 py-2">
          <ul className="space-y-1.5">
            {POPULAR.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/${c.id}`}
                  className={`calc-link ${currentId === c.id ? 'font-bold text-gray-900' : ''}`}
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Same category */}
      {catCalcs.length > 0 && (
        <div className="calc-card mb-4">
          <div className="section-header">{CATEGORY_LABELS[category] || 'Related Calculators'}</div>
          <div className="px-3 py-2">
            <ul className="space-y-1.5">
              {catCalcs.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/${c.id}`}
                    className={`calc-link ${currentId === c.id ? 'font-bold text-gray-900 underline' : ''}`}
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Category links */}
      <div className="calc-card">
        <div className="section-header">Calculator Categories</div>
        <div className="px-3 py-2">
          {Object.entries(CATEGORY_LABELS).map(([cat, label]) => (
            <Link
              key={cat}
              href={`/${cat === 'fitness' ? 'fitness-and-health' : cat}-calculator`}
              className="block py-1 calc-link"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
