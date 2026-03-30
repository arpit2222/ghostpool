import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/providers/Providers";
import AppShell from "@/components/layout/AppShell";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D0B1A",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "GhostPool — Private Prediction Markets on Arbitrum",
  description:
    "Privacy-first prediction markets powered by Fhenix FHE on Arbitrum Sepolia. Bet anonymously.",
  keywords: ["ghostpool", "fhenix", "fhe", "prediction", "arbitrum", "privacy", "web3", "encrypted"],
  authors: [{ name: "GhostPool" }],
  openGraph: {
    title: "GhostPool — Private Prediction Markets on Arbitrum",
    description:
      "Privacy-first prediction markets powered by Fhenix FHE. Bet anonymously.",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/icon.png",
        width: 512,
        height: 512,
        alt: "GhostPool",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "GhostPool — Private Prediction Markets on Arbitrum",
    description:
      "Privacy-first prediction markets powered by Fhenix FHE. Bet anonymously.",
    images: ["/icon.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers>
          <AppShell>
            {children}
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
