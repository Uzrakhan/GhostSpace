import type { Metadata } from "next";
import { Syne, DM_Mono, Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import SmoothScroll from "./components/SmoothScroll";
import CursorGlow from "./components/CursorGlow";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ghost-space.vercel.app"),
  title: {
    default: "GhostSpace | Google Storage Intelligence & Safe Cleanup",
    template: "%s · GhostSpace",
  },
  description:
    "Spot exact MD5 Drive duplicates, heavy Gmail senders, and forgotten files, then reclaim gigabytes safely via 30-day Trash with real Undo.",
  keywords: [
    "Google Drive cleaner",
    "Gmail storage cleanup",
    "MD5 duplicate finder",
    "Google storage analytics",
    "GhostSpace",
  ],
  openGraph: {
    type: "website",
    url: "https://ghost-space.vercel.app",
    siteName: "GhostSpace",
    title: "GhostSpace | Reclaim Your Google Storage Safely",
    description:
      "Find exact MD5 Drive duplicates, audit heavy Gmail senders, and reclaim gigabytes via reversible 30-day Trash. Includes a 1-click interactive demo.",
    images: [
      {
        url: "/screenshots/hero.jpg",
        width: 1200,
        height: 840,
        alt: "GhostSpace X-Ray Google storage intelligence hero",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GhostSpace | Reclaim Your Google Storage Safely",
    description:
      "MD5 duplicate detection, Gmail sender audit, sandboxed email viewer, and Gemini AI storage copilot. Try the live interactive demo.",
    images: ["/screenshots/hero.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${syne.variable} ${dmMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#08080a] text-zinc-100">
        <Providers>
          <SmoothScroll />
          <CursorGlow />
          {children}
        </Providers>
      </body>
    </html>
  );
}
