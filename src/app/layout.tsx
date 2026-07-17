import type { Metadata } from "next";
import { Outfit, Space_Mono } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Akash | Product Designer | Portfolio",
  description: "Into the Spider-Verse inspired creative portfolio of Akash, a Product Designer designing products that matter. Weightless anti-gravity scroll, parallax, and street-art brutalist aesthetics.",
  authors: [{ name: "Akash" }],
  keywords: ["Product Designer", "UX/UI Design", "Spider-Verse Portfolio", "Interactive Portfolio", "Creative Developer", "Next.js Portfolio"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-manga-paper text-manga-black selection:bg-manga-red selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
