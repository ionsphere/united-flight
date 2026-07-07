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
  title: "PQP Optimizer — United MileagePlus Status Maximizer",
  description:
    "Optimize your United MileagePlus Premier Qualifying Points (PQP) for any flight route. Compare United cash fares, Star Alliance partner airlines, and award mile redemptions to hit your target status tier most efficiently.",
  keywords: ["United Airlines", "MileagePlus", "PQP", "Premier Qualifying Points", "Elite Status", "Star Alliance"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950`}
      >
        {children}
      </body>
    </html>
  );
}
