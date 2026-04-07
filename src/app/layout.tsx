import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "You Are Small",
  description: "A cinematic journey through the cosmos.",
  openGraph: {
    title: "You Are Small",
    description: "A cinematic journey through the cosmos.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "You Are Small",
    description: "A cinematic journey through the cosmos.",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jetbrainsMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
