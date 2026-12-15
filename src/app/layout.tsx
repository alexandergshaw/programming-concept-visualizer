import type { Metadata, Viewport } from "next";
import { Caveat_Brush, Geist, Geist_Mono, Kalam, Lora, Recursive } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { Analytics } from '@vercel/analytics/next';
import Providers from "@/components/common/Providers";
import { THEME_COOKIE, normalizeTheme } from "@/components/common/themeConfig";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Warm serif used for headings — the "textbook" voice.
const lora = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const brush = Caveat_Brush({ weight: '400', subsets: ['latin'], variable: '--font-caveat-brush', display: 'swap', preload: false });
const handwriting = Kalam({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-kalam', display: 'swap', preload: false });
const writingMono = Recursive({ weight: 'variable', axes: ['MONO', 'CASL'], subsets: ['latin'],
  variable: '--font-recursive', display: 'swap', preload: false });

const writeOnInitialPaint = `if(self===top&&new URLSearchParams(location.search).get('embed')!=='1'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.writing='';`;

export const metadata: Metadata = {
  title: "Concept Visuals",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Allow users to zoom for accessibility.
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Resolve the theme server-side from the cookie so the SSR markup already
  // carries the right theme — no flash of the wrong theme on load.
  const cookieStore = await cookies();
  const initialTheme = normalizeTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <html lang="en" data-theme={initialTheme} suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${lora.variable} ${brush.variable} ${handwriting.variable} ${writingMono.variable}`}>
      <body className="antialiased">
        {initialTheme === 'calligraphy' && <script dangerouslySetInnerHTML={{ __html: writeOnInitialPaint }} />}
        <Providers initialTheme={initialTheme}>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
