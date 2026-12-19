import type { Metadata } from "next";
import { VT323 } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/portfolio/Header";
import { PixelCursor } from "@/components/ui/PixelCursor";
import { PixelNoise } from "@/components/ui/PixelNoise";

const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: ["monospace"],
  variable: "--font-vt323",
});

export const metadata: Metadata = {
  title: "Akshaya — Portfolio",
  description: "Personal portfolio of Akshaya.",
  icons: {
    icon: "/images/profile.jpg",
    shortcut: "/images/profile.jpg",
    apple: "/images/profile.jpg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${vt323.variable} ${vt323.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[color:var(--color-black)] text-[color:var(--color-ink-on-black)]">
        <PixelNoise />
        <PixelCursor />
        <Header />
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
