import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: {
    default: 'Free Online Calculators — Calculator.app',
    template: '%s | Calculator.app',
  },
  description:
    'Free online calculators for finance, health, math, and everyday calculations. Mortgage, BMI, compound interest, percentage, loan, calorie, and 200+ more calculators.',
  keywords: ['calculator', 'online calculator', 'free calculator', 'financial calculator', 'mortgage calculator'],
  authors: [{ name: 'Calculator.app' }],
  creator: 'Calculator.app',
  metadataBase: new URL('https://www.calculator.app'),
  openGraph: {
    type: 'website',
    siteName: 'Calculator.app',
    locale: 'en_US',
  },
  twitter: { card: 'summary' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col bg-white text-gray-900 antialiased">
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
