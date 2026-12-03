import './globals.css';
import './new-look.css';
import { Montserrat, Fraunces, JetBrains_Mono } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AppShell from '@/components/AppShell';
import { organizationSchema, websiteSchema, siteNavigationSchema, jsonLdScript } from '@/lib/schema';
import { GoogleAnalytics } from '@next/third-parties/google';

// Brand font, applied site-wide (nav, body copy, cards, heroes, dashboard).
const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-montserrat',
  display: 'swap',
});

// Additional fonts writers can pick from the article editor's font dropdown.
// their chosen body font since bold is applied via <strong>.

// Editorial serif display face — used on the About page (headline, pull-quotes,
// pillar numerals) for a magazine feel distinct from the site-wide Montserrat.
const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
  // Only the About and Donate pages use this face. Preloading made every
  // page download it (about 80 KB) on first load; without preload the
  // browser fetches it only where it's actually rendered.
  preload: false,
});

// Monospace face — used on the Donate page's Bitcoin-native styling
// (status bar, tx labels, ledger figures).
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  // Used on the Donate page and the article "Courier" font option only.
  preload: false,
});

// The domain cutover is done: this project serves www.bitcoinafricastory.com directly, so
// OG/Twitter images resolve against the real domain. This previously read
// VERCEL_PROJECT_PRODUCTION_URL as a migration workaround (pointing previews at the
// .vercel.app URL while the old site still held the domain) — that indirection is no longer
// needed and produced an unreliable absolute URL, which is why og:image stopped being emitted.
const currentSiteUrl = 'https://www.bitcoinafricastory.com';

// Set NEXT_PUBLIC_GA_ID in Vercel. Falls back to the measurement ID already
// present in the Firebase config so analytics works immediately.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-GHQSRJ6MQH';

export const metadata = {
  metadataBase: new URL('https://www.bitcoinafricastory.com'),
  title: {
    default: 'Bitcoin Africa Story | Bitcoin Adoption, News & Stories from Africa',
    template: '%s | Bitcoin Africa Story',
  },
  description:
    'Bitcoin Africa Story is an independent media and education platform documenting Bitcoin adoption, innovation, and impact across the African continent.',
  authors: [{ name: 'Bitcoin Africa Story' }],
  openGraph: {
    type: 'website',
    siteName: 'Bitcoin Africa Story',
    title: 'Bitcoin Africa Story - Bitcoin News, Education & Community in Africa',
    description:
      'Bitcoin Africa Story is an independent media and education platform documenting Bitcoin adoption, innovation, and impact across the African continent.',
    images: [
      {
        url: `${currentSiteUrl}/assets/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Bitcoin Africa Story — Documenting Bitcoin adoption across Africa',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bitcoin Africa Story - Bitcoin News, Education & Community in Africa',
    description:
      'Bitcoin Africa Story is an independent media and education platform documenting Bitcoin adoption, innovation, and impact across the African continent.',
    images: [`${currentSiteUrl}/assets/og-image.jpg`],
  },
  icons: {
    icon: ['/favicon-32x32.png', '/icon-192.png'],
    // Must be square: iOS applies its own rounded mask and does not letterbox.
    // This previously pointed at favicon-192.png, which is actually 112x152,
    // so a home-screen save came out cropped and off-centre.
    apple: '/apple-touch-icon.png',
  },
  alternates: {
    canonical: 'https://www.bitcoinafricastory.com',
    languages: {
      en: 'https://www.bitcoinafricastory.com',
      'x-default': 'https://www.bitcoinafricastory.com',
    },
    // The RSS and llms.txt links are in <head> below, not here: every page
    // sets its own `alternates` (for its canonical), which replaces this whole
    // object, so links declared here never reached a single public page.
  },
  // Lets Google show large image previews and untruncated snippets, which
  // materially improves how stories appear in search and Discover.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    // Poppins, Inter and Merriweather were previously loaded here too, but
    // they are ONLY used by the dashboard's article-editor font picker — every
    // public visitor was downloading three typefaces they would never see.
    // They now load inside the dashboard layout instead.
    <html lang="en" suppressHydrationWarning className={`${montserrat.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}>
      <head>
        {/* The reader's light/dark choice from the header switch, applied
            before the page paints so it doesn't flash the other theme. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('bas-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}" }} />
        <link rel="alternate" type="application/rss+xml" title="Bitcoin Africa Story RSS Feed" href="https://www.bitcoinafricastory.com/rss.xml" />
        <link rel="alternate" type="text/plain" title="Bitcoin Africa Story for LLMs" href="https://www.bitcoinafricastory.com/llms.txt" />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(organizationSchema())} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(websiteSchema())} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(siteNavigationSchema())} />
      </head>
      <body className={montserrat.className}>
        <AppShell header={<Header />} footer={<Footer />}>
          {children}
        </AppShell>
        {/* Analytics was never actually installed — the measurementId sat unused
            in the Firebase config and no gtag script was ever loaded, so the GA
            dashboard showed zeros regardless of real traffic. This mounts it
            properly and handles App Router client-side navigations, which a
            plain gtag snippet does not.

            Rendered only when the ID is configured, so local development and
            preview deployments don't pollute production stats. */}
        {GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
      </body>
    </html>
  );
}
