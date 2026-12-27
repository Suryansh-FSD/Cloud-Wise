import { ScrollFallback } from "@/components/ScrollFallback";
import type { Metadata } from "next";
import "@fontsource/google-sans/400.css";
import "@fontsource/google-sans/500.css";
import "@fontsource/google-sans/600.css";
import "@fontsource/google-sans/700.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { WorkloadProvider } from "@/context/WorkloadContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudWise — Make Smarter Cloud Decisions",
  description:
    "Compare infrastructure costs, simulate 24-hour demand, and choose the right cloud service and deployment model. Built for ABES Cloud Hackathon 2026 Problem 2.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className="h-full antialiased">
      <body className="min-h-full">
        <ThemeProvider>
          <ScrollFallback />
          <WorkloadProvider>{children}</WorkloadProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
