import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ScriptIQ — AI-Powered Exam Answer Evaluation",
    template: "%s | ScriptIQ",
  },
  description:
    "Upload your answer sheets and get instant AI-powered evaluation with detailed marks breakdown, subject-wise analytics, and personalized performance insights.",
  keywords: [
    "exam evaluation",
    "AI grading",
    "answer sheet evaluation",
    "student performance",
    "AI tutor",
    "exam analytics",
  ],
  authors: [{ name: "ScriptIQ" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: "ScriptIQ — AI-Powered Exam Answer Evaluation",
    description:
      "Upload your answer sheets and get instant AI-powered evaluation with detailed feedback and analytics.",
    siteName: "ScriptIQ",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScriptIQ",
    description: "AI-Powered Exam Answer Evaluation Platform",
  },
  robots: {
    index: true,
    follow: true,
  },
};

import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth/AuthProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        <AuthProvider>
          <ThemeProvider defaultTheme="light" storageKey="scriptiq-theme">
            {children}
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
