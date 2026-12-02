import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth/AuthProvider";

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "400 800",
  variable: "--font-heading",
  display: "swap",
});

const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/newsreader-italic-latin.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 700",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ScriptIQ — Precision Exam Evaluation & Paper Studio",
    template: "%s | ScriptIQ",
  },
  description:
    "Institutional-grade exam answer sheet evaluation, rubric breakdown, question paper authoring, and performance analytics.",
  keywords: [
    "exam evaluation",
    "AI grading",
    "answer sheet evaluation",
    "question paper generator",
    "student performance",
    "exam analytics",
  ],
  authors: [{ name: "ScriptIQ" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: "ScriptIQ — Precision Exam Evaluation & Paper Studio",
    description:
      "Upload answer sheets for rubric-accurate evaluation or compose print-ready examination papers in seconds.",
    siteName: "ScriptIQ",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScriptIQ",
    description: "Precision Exam Evaluation & Paper Authoring Platform",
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
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AuthProvider>
          <ThemeProvider defaultTheme="light" storageKey="scriptiq-theme-v2">
            {children}
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
