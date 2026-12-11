import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ALL_CALCULATORS, getCalculatorById, getCalculatorsByCategory } from '@/lib/calculators/registry';
import UniversalCalculator from '@/components/calculators/UniversalCalculator';
import Breadcrumb from '@/components/layout/Breadcrumb';
import Sidebar from '@/components/layout/Sidebar';

// ─── Static Param Generation ─────────────────────────────────────────────────
export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  for (const c of ALL_CALCULATORS) {
    params.push({ slug: c.id });
    params.push({ slug: `${c.id}.html` });
  }
  return params;
}

// ─── Metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const id = slug.replace(/\.html$/, '');
  const calc = getCalculatorById(id);
  if (!calc) return { title: 'Calculator Not Found' };

  return {
    title: calc.title,
    description: calc.description,
    keywords: calc.keywords.join(', '),
    alternates: {
      canonical: `https://www.calculator.app/${calc.id}`,
    },
    openGraph: {
      title: calc.title,
      description: calc.description,
      type: 'website',
    },
  };
}

// ─── Category Hub Links ────────────────────────────────────────────────────────
const CATEGORY_HREF: Record<string, string> = {
  financial: '/financial-calculator',
  fitness: '/fitness-and-health-calculator',
  math: '/math-calculator',
  other: '/other-calculator',
};
const CATEGORY_LABEL: Record<string, string> = {
  financial: 'Financial Calculators',
  fitness: 'Fitness & Health Calculators',
  math: 'Math Calculators',
  other: 'Other Calculators',
};

// ─── JSON-LD Structured Data ──────────────────────────────────────────────────
function JsonLd({ calc, breadcrumbItems }: { calc: NonNullable<ReturnType<typeof getCalculatorById>>; breadcrumbItems: { label: string; href?: string }[] }) {
  const baseUrl = 'https://www.calculator.app';

  // WebApplication schema
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: calc.title,
    description: calc.description,
    url: `${baseUrl}/${calc.id}`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: calc.keywords.join(', '),
    creator: { '@type': 'Organization', name: 'Calculator.app', url: baseUrl },
  };

  // BreadcrumbList schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: `${baseUrl}${item.href}` } : {}),
    })),
  };

  // FAQPage schema (only if FAQs exist)
  const faqSchema = calc.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: calc.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  } : null;

  // HowTo schema
  const howToSchema = calc.howToUseSteps.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to Use the ${calc.title}`,
    description: calc.description,
    step: calc.howToUseSteps.map((step, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      text: step,
    })),
  } : null;

  const schemas = [appSchema, breadcrumbSchema, faqSchema, howToSchema].filter(Boolean);

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}

// ─── Page Component ───────────────────────────────────────────────────────────
export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const id = slug.replace(/\.html$/, '');
  const calc = getCalculatorById(id);

  if (!calc) notFound();

  const related = getCalculatorsByCategory(calc.category)
    .filter((c) => c.id !== calc.id)
    .slice(0, 8);

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: CATEGORY_LABEL[calc.category], href: CATEGORY_HREF[calc.category] },
    { label: calc.title },
  ];

  return (
    <>
      <JsonLd calc={calc} breadcrumbItems={breadcrumbItems} />
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Calculator Box */}
            <div className="calc-card mb-6">
              <div className="section-header">{calc.title}</div>
              <div className="px-4 py-4">
                <p className="text-xs text-gray-600 mb-4 leading-relaxed">
                  {calc.description}
                </p>
                <UniversalCalculator calcId={calc.id} />
              </div>
            </div>

            {/* What is this calculator? */}
            <div className="calc-card mb-4">
              <div className="px-4 py-4">
                <h2 className="text-base font-bold text-gray-800 mb-2">What is the {calc.shortTitle}?</h2>
                <p className="text-sm text-gray-700 leading-relaxed">{calc.purposeText}</p>
              </div>
            </div>

            {/* How to Use */}
            <div className="calc-card mb-4">
              <div className="px-4 py-4">
                <h2 className="text-base font-bold text-gray-800 mb-2">How to Use This Calculator</h2>
                <ol className="list-decimal list-inside space-y-1.5">
                  {calc.howToUseSteps.map((step, i) => (
                    <li key={i} className="text-sm text-gray-700">{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Formula */}
            {calc.formulaText && (
              <div className="calc-card mb-4">
                <div className="px-4 py-4">
                  <h2 className="text-base font-bold text-gray-800 mb-2">Formula Used</h2>
                  <div className="formula-box text-sm">{calc.formulaText}</div>
                  <p className="text-xs text-gray-500 mt-2">
                    All calculations use established mathematical formulas. Results are computed instantly in your browser.
                  </p>
                </div>
              </div>
            )}

            {/* Common Uses */}
            {calc.useCases.length > 0 && (
              <div className="calc-card mb-4">
                <div className="px-4 py-4">
                  <h2 className="text-base font-bold text-gray-800 mb-2">Common Uses</h2>
                  <ul className="list-disc list-inside space-y-1">
                    {calc.useCases.map((uc, i) => (
                      <li key={i} className="text-sm text-gray-700">{uc}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* FAQs */}
            {calc.faqs.length > 0 && (
              <div className="calc-card mb-4">
                <div className="px-4 py-4">
                  <h2 className="text-base font-bold text-gray-800 mb-3">
                    Frequently Asked Questions
                  </h2>
                  {calc.faqs.map((faq, i) => (
                    <div key={i} className="faq-item">
                      <div className="faq-question">{faq.question}</div>
                      <div className="faq-answer">{faq.answer}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related Calculators */}
            {related.length > 0 && (
              <div className="calc-card mb-4">
                <div className="px-4 py-4">
                  <h2 className="text-base font-bold text-gray-800 mb-3">Related Calculators</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {related.map((r) => (
                      <Link
                        key={r.id}
                        href={`/${r.id}`}
                        className="block p-2 border border-gray-200 rounded text-xs text-blue-700 hover:border-blue-400 hover:bg-blue-50 transition-colors"
                      >
                        {r.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <div className="disclaimer-box text-xs">
              <strong>Disclaimer:</strong> This calculator is provided for informational and educational
              purposes only. Results are estimates based on the inputs provided and the formulas used.
              They should not be relied upon as professional financial, medical, legal, or tax advice.
              Always consult a qualified professional for important decisions.
            </div>
          </div>

          {/* Sidebar */}
          <div className="hidden lg:block w-52 shrink-0">
            <Sidebar currentId={calc.id} category={calc.category} />
          </div>
        </div>
      </div>
    </>
  );
}
