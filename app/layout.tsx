import type { Metadata } from "next";
import { Fraunces, Inter, Space_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

/* Display face — warm, soft-serif, a little wonky. Carries the brand's
   personality on headlines and large numerals. Used sparingly. */
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

/* Body face — kept for legibility at small sizes across nav, paragraphs,
   buttons, and card copy. */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});
<head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet" />
</head>
/* "Ticket" face — printed-receipt mono, used only for eyebrows, prices,
   step numerals, and the QR mockup labels. This is the page's signature
   typographic move: it ties every printed-looking element back to the
   paper ticket a diner actually holds. Never used for headlines or body copy. */
const spaceMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-ticket",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Ember – Digital Menus for Restaurants",
  description:
    "Create beautiful digital menus for your restaurant. QR codes, templates, and analytics. Made for restaurants worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(fraunces.variable, inter.variable, spaceMono.variable)}
    >
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}