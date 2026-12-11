'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Search, Calculator, Menu, X } from 'lucide-react';
import { searchCalculators } from '@/lib/calculators/registry';

export default function Header() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ReturnType<typeof searchCalculators>>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleSearch(q: string) {
    setQuery(q);
    setResults(q.trim().length >= 2 ? searchCalculators(q).slice(0, 10) : []);
  }

  return (
    <header style={{ background: '#0055a5', borderBottom: '3px solid #003d80' }}>
      <div className="max-w-7xl mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center gap-4 py-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 no-underline shrink-0">
            <Calculator size={22} className="text-white" />
            <span className="text-white font-bold text-lg tracking-tight">Calculator.app</span>
          </Link>

          {/* Search */}
          <div className="relative flex-1 max-w-xl">
            <div className="flex items-center bg-white rounded overflow-hidden border-2 border-yellow-300 focus-within:border-yellow-400">
              <Search size={16} className="ml-3 text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search calculators…"
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                className="flex-1 px-2 py-1.5 text-sm outline-none border-0 ring-0"
              />
            </div>
            {results.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-b shadow-lg z-50 mt-0.5 overflow-hidden">
                {results.map((c) => (
                  <Link
                    key={c.id}
                    href={`/${c.id}`}
                    onClick={() => { setQuery(''); setResults([]); }}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-800 hover:bg-blue-50 no-underline border-b border-gray-100 last:border-0"
                  >
                    <Calculator size={13} className="text-blue-600 shrink-0" />
                    <span className="font-medium">{c.title}</span>
                    <span className="text-xs text-gray-400 ml-auto capitalize">{c.category}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Category nav */}
        <nav className="hidden md:flex items-center gap-0 text-sm pb-0">
          {[
            { href: '/', label: 'Home' },
            { href: '/financial-calculator', label: 'Financial' },
            { href: '/fitness-and-health-calculator', label: 'Fitness & Health' },
            { href: '/math-calculator', label: 'Math' },
            { href: '/other-calculator', label: 'Other' },
            { href: '/sitemap.html', label: 'All Calculators' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-white hover:bg-white/20 no-underline rounded-t text-sm font-medium transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Mobile nav */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-2 flex flex-col gap-1">
            {[
              { href: '/', label: 'Home' },
              { href: '/financial-calculator', label: 'Financial Calculators' },
              { href: '/fitness-and-health-calculator', label: 'Fitness & Health Calculators' },
              { href: '/math-calculator', label: 'Math Calculators' },
              { href: '/other-calculator', label: 'Other Calculators' },
              { href: '/sitemap.html', label: 'All Calculators' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-white hover:bg-white/20 no-underline rounded text-sm font-medium"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
