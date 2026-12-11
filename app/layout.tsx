import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Footer, Header } from "@/components/Header";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "CreditPilot AI · Smart credit approvals, one chat away",
  description:
    "Beta class demo: a WhatsApp style chat that ranks 6 credit platforms and applies to one at a time. Simulated data, no real credit checks.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "CreditPilot AI",
    description: "Smart credit approvals, one chat away. Beta demo with simulated data.",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "CreditPilot AI" },
};

export const viewport: Viewport = {
  themeColor: "#0B2545",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <LanguageProvider>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
