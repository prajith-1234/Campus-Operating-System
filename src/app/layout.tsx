import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CampusOS AI — The AI Operating System for Higher Education",
  description:
    "An AI-native intelligent platform where multiple AI agents collaborate using LangGraph workflows, RAG, semantic search, memory, and intelligent orchestration to assist students, faculty, librarians, administrators, and principals.",
  keywords: [
    "CampusOS",
    "AI Education",
    "LangGraph",
    "RAG",
    "Multi-Agent AI",
    "Higher Education",
    "Placement Intelligence",
  ],
  authors: [{ name: "CampusOS AI" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "CampusOS AI",
    description: "The AI Operating System for Higher Education",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <SonnerToaster />
      </body>
    </html>
  );
}
