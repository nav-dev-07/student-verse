import type { Metadata } from "next";
import { Anton, Inter, Space_Mono } from "next/font/google";
import { THEME_SCRIPT } from "./components/theme";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StudentVerse",
  description: "Deals built for students. Scratch, spin, tear and slap stickers on everything.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // the inline script sets data-theme before the first paint, so React must accept the attribute it added
    <html lang="en" className={`${anton.variable} ${spaceMono.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
