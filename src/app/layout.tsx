import type { Metadata } from "next";
import { Archivo, Bungee } from "next/font/google";
import "./globals.css";

const marquee = Bungee({
  variable: "--font-marquee",
  weight: "400",
  subsets: ["latin"],
});

const body = Archivo({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Merry Survey — A Christmas Game Show",
  description: "A Christmas game show for the whole family, built on real survey answers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${marquee.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
