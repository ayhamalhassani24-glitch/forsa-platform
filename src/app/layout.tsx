import type { Metadata } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Toaster } from "sonner";
import { I18nProvider } from "@/i18n/provider";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Forsa | فرصة — AI-Powered Recruitment Platform",
  description:
    "Better interview preparation and clearer hiring evaluation. An Omani AI platform connecting job seekers and employers. استعداد أفضل للمقابلة، وتقييم أوضح للتوظيف.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${geistSans.variable} ${geistMono.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <I18nProvider>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </I18nProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
