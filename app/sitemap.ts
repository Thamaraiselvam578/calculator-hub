import { MetadataRoute } from 'next';
import { ALL_CALCULATORS } from '@/lib/calculators/registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://www.calculator.app';
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/financial-calculator`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/fitness-and-health-calculator`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/math-calculator`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/other-calculator`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/sitemap.html`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
  ];

  const calcPages: MetadataRoute.Sitemap = ALL_CALCULATORS.map((c) => ({
    url: `${base}/${c.id}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: c.popular ? 0.85 : 0.75,
  }));

  return [...staticPages, ...calcPages];
}
