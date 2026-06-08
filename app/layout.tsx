import type { Metadata } from "next";
import { Inter, Playfair_Display, Geist } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import AppLayout from "@/components/layout/AppLayout";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NyayAI — AI-Powered Indian Legal Assistant",
  description:
    "NyayAI helps citizens understand legal documents and helps lawyers draft legal notices faster. India's leading AI-powered LegalTech platform.",
  keywords:
    "Indian legal AI, legal notice generator, document summary, legal assistant India, NyayAI",
  openGraph: {
    title: "NyayAI — AI-Powered Indian Legal Assistant",
    description:
      "Generate professional Indian legal notices and understand legal documents with AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn(inter.variable, playfair.variable, "font-sans", geist.variable)}>
      <body className="font-inter antialiased bg-navy-950">
        <AppLayout>{children}</AppLayout>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "hsl(220, 40%, 13%)",
              border: "1px solid hsl(43, 60%, 50%)",
              color: "#e2e8f0",
            },
          }}
        />
      </body>
    </html>
  );
}
