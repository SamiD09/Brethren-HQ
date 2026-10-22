import type { Metadata } from 'next';
import { Newsreader, Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider, themeInitScript } from '@/components/shared/theme-provider';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { TermsReacceptGate } from '@/components/auth/terms-reaccept-modal';
import { copy } from '@/lib/copy';

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  style: ['normal', 'italic'],
  weight: ['400', '500', '600', '700'],
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: {
    template: '%s | BrethrenHQ',
    default: 'BrethrenHQ — Private Workshop & Directory',
  },
  description: copy.brand.tagline,
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-touch-icon.svg',
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://brethrenhq.xyz'),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${instrumentSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
        <ThemeProvider>
          <TermsReacceptGate />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
