import type { Metadata } from "next";
import "@fontsource/google-sans/400.css";
import "@fontsource/google-sans/500.css";
import "@fontsource/google-sans/600.css";
import "@fontsource/google-sans/700.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { WorkloadProvider } from "@/context/WorkloadContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudWise — Intelligent Cloud Service-Model & Cost Advisor",
  description:
    "ABES Cloud Hackathon 2026 Problem 2: Deterministic cloud service & deployment advisor, monthly cost comparison, and 24-hour elasticity simulator.",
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
          <WorkloadProvider>{children}</WorkloadProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
