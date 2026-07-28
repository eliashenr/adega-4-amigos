import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://app-beta-topaz-31.vercel.app";

export const metadata: Metadata = {
  title: {
    default: "Adega 4 Amigos | Delivery de Bebidas em Sorocaba",
    template: "%s | Adega 4 Amigos",
  },
  description:
    "Cervejas, destilados, refrigerantes e petiscos com entrega rapida em Sorocaba. Faca seu pedido online!",
  keywords: [
    "adega sorocaba",
    "delivery bebidas sorocaba",
    "cerveja gelada sorocaba",
    "whisky sorocaba",
    "gin sorocaba",
    "bebidas delivery",
    "adega 4 amigos",
  ],
  authors: [{ name: "Adega 4 Amigos" }],
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: "Adega 4 Amigos",
    title: "Adega 4 Amigos | Delivery de Bebidas em Sorocaba",
    description:
      "Cervejas, destilados, refrigerantes e petiscos com entrega rapida em Sorocaba. Pedido facil pelo WhatsApp!",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Adega 4 Amigos - Delivery de Bebidas em Sorocaba",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Adega 4 Amigos | Delivery de Bebidas",
    description:
      "Cervejas, destilados e petiscos com entrega rapida em Sorocaba.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  other: {
    "theme-color": "#D4952B",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body
        className="min-h-full flex flex-col font-[var(--font-inter)]"
        style={{ background: "var(--color-bg)", color: "var(--color-text)" }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LiquorStore",
              name: "Adega 4 Amigos",
              description:
                "Delivery de bebidas geladas em Sorocaba - cervejas, destilados, refrigerantes e petiscos.",
              url: SITE_URL,
              telephone: "+5515991877155",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Rua Rene Regaconi, 206",
                addressLocality: "Sorocaba",
                addressRegion: "SP",
                postalCode: "18087-632",
                addressCountry: "BR",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: -23.4735,
                longitude: -47.4205,
              },
              openingHoursSpecification: {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [
                  "Monday", "Tuesday", "Wednesday", "Thursday",
                  "Friday", "Saturday", "Sunday",
                ],
                opens: "10:00",
                closes: "22:00",
              },
              priceRange: "$$",
              servesCuisine: "Bebidas",
              hasDeliveryMethod: {
                "@type": "DeliveryMethod",
                name: "WhatsApp",
              },
            }),
          }}
        />
        <Header />
        <main className="flex-1 pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
