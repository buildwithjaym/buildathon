import type { Metadata } from "next";
import { CrabbyPreloader } from "@/components/brand/crabby-preloader";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRABBY — The Zamboanga Budget Buddy",
  description:
    "Explore More. Spend Smarter. Discover Zamboanga City destinations, calculate shared transport and boat fares, and build a budget-smart itinerary with Crabby.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <CrabbyPreloader />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
