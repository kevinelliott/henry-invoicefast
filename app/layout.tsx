import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "InvoiceFast — Free Invoice Generator for Freelancers",
  description:
    "Create professional invoices in 60 seconds. No signup. No fees. PDF download with automatic tax, discounts, and late fee calculations. Used by 10,000+ freelancers.",
  keywords: [
    "invoice generator",
    "free invoice",
    "freelance invoice",
    "invoice template",
    "invoice PDF",
    "invoice maker",
    "billing",
  ],
  openGraph: {
    title: "InvoiceFast — Free Invoice Generator",
    description: "Create professional invoices in 60 seconds. No signup required.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-white`}
      >
        {children}
      </body>
    </html>
  );
}
