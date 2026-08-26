import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://kandara2027.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Kandara 2027 — Public Opinion Poll",
  description:
    "If the 2027 Kandara MP election were held today, which political party would you prefer to support? Cast your vote and see the current results.",
  openGraph: {
    title: "Kandara 2027 — Public Opinion Poll",
    description:
      "If the 2027 Kandara MP election were held today, which political party would you prefer to support? Cast your vote and see the current results.",
    url: SITE_URL,
    siteName: "Kandara 2027 Poll",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_KE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kandara 2027 — Public Opinion Poll",
    description: "Cast your vote: which party would you support in the 2027 Kandara MP election?",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
