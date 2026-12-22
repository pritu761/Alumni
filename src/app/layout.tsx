import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { AppShell } from "@/components/AppShell";
import { Toaster } from "@/components/ui/sonner";
import { PWAInstallBanner } from "@/components/PWAComponents";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  title: {
    default: "Alumni Network — Connect, Mentor & Give Back",
    template: "%s | Alumni Network",
  },
  description:
    "Connect with fellow graduates, attend reunions and summits, discover career opportunities, mentor emerging talent, and support campus initiatives.",
  manifest: "/manifest.json",
  keywords: ["alumni", "network", "events", "jobs", "mentorship", "giving", "university"],
  metadataBase: new URL(appUrl),
  openGraph: {
    type: "website",
    siteName: "Alumni Network",
    title: "Alumni Network",
    description:
      "Connect with fellow graduates, attend reunions and summits, discover career opportunities, mentor emerging talent, and support campus initiatives.",
    url: appUrl,
    images: [{ url: "/images/hero-campus.jpg", width: 1200, height: 675, alt: "Alumni Network Campus" }],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png" },
      { url: "/icons/icon-512x512.png" },
    ],
    apple: [{ url: "/icons/icon-180x180.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Alumni Network",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#151a26" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable}`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SerwistProvider swUrl="/serwist/sw.js">
            <AuthProvider>
              <AppShell>{children}</AppShell>
              <PWAInstallBanner />
              <Toaster position="bottom-right" richColors />
            </AuthProvider>
          </SerwistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
