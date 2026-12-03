import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ScrubAuthTokens } from "@/components/ScrubAuthTokens";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-hub-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-hub-mono" });

export const metadata: Metadata = {
  title: "Th3 Conglomerate",
  description: "Private hangout for the crew.",
  robots: { index: false, follow: false }, // keep it out of Google
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`dark ${sans.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-neutral-950 font-sans text-neutral-100 antialiased">
        <ScrubAuthTokens />
        {children}
      </body>
    </html>
  );
}