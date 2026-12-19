import type { Metadata } from "next";
import { Inter, Playfair_Display, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KAKA CHASHMA | Premium Sunglasses",
    template: "%s | KAKA CHASHMA",
  },
  description:
    "Discover premium sunglasses that define your style. Aviator, Wayfarer, Round & Rectangle collections. See the world differently.",
  keywords: [
    "sunglasses",
    "premium eyewear",
    "aviator sunglasses",
    "wayfarer",
    "Pakistan sunglasses",
    "KAKA CHASHMA",
  ],
  authors: [{ name: "KAKA CHASHMA" }],
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "KAKA CHASHMA",
    title: "KAKA CHASHMA | Premium Sunglasses",
    description: "See the world differently. Premium eyewear that defines your style.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${cormorant.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#0A0A0A",
              color: "#FAF7F2",
              border: "none",
            },
          }}
        />
      </body>
    </html>
  );
}
