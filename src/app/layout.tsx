import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { UIProvider } from "@/context/UIContext";
import { ContactDrawer } from "@/components/ui/ContactDrawer";
import { AuthProvider } from "@/context/AuthContext";
import { SITE_URL } from "@/lib/site";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Anakupto | Websites for Bands and Musicians",
    template: "%s | Anakupto",
  },
  description:
    "Anakupto builds websites for bands and musicians: shows, music, merch and press in one fast site, with real-time 3D for record releases.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Anakupto",
    title: "Anakupto | Websites for Bands and Musicians",
    description: "Websites for bands and musicians, with real-time 3D that turns your record into a world.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="lenis">
      <body className={`${outfit.variable} antialiased bg-background text-foreground`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: "Anakupto",
              url: SITE_URL,
              logo: `${SITE_URL}/logo.png`,
              email: "hello@anakupto.com",
              description: "Websites for bands and musicians, with real-time 3D for record releases.",
              address: { "@type": "PostalAddress", addressLocality: "Oklahoma City", addressRegion: "OK", addressCountry: "US" },
              areaServed: "Worldwide",
              founder: { "@type": "Person", name: "Felipe Cantu Jr" },
            }),
          }}
        />
        <AuthProvider>
          <UIProvider>
            <Header />
            <ContactDrawer />
            <SmoothScroll>
              {children}
              <Footer />
            </SmoothScroll>
          </UIProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
