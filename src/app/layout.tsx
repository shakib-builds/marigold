import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted from @fontsource (Latin, which covers Danish), so builds never depend on reaching Google Fonts.
const instrumentSerif = localFont({
  variable: "--font-instrument-serif",
  src: [
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
});

const interTight = localFont({
  variable: "--font-inter-tight",
  src: [
    { path: "../../node_modules/@fontsource/inter-tight/files/inter-tight-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/inter-tight/files/inter-tight-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
});

const description = "A boutique hotel on the Øresund in Helsingør, Denmark. Rooms & suites, wellness, dining and meetings.";

export const metadata: Metadata = {
  // Absolute URLs for share previews. Set NEXT_PUBLIC_SITE_URL to use another address (e.g. a custom domain).
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://marigold.hotel-dhaka.workers.dev"),
  title: "Marigold House — Quiet rooms by the sea",
  description,
  openGraph: {
    type: "website",
    siteName: "Marigold House",
    locale: "en_GB",
    title: "Marigold House — Quiet rooms by the sea",
    description,
    images: [{ url: "/images/hero-landing.jpg", alt: "Marigold House seen from the pool terrace" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/hero-landing.jpg"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${instrumentSerif.variable} ${interTight.variable}`}>
      <body>{children}</body>
    </html>
  );
}
