import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { UIProvider } from "@/context/UIContext";
import { ContactDrawer } from "@/components/ui/ContactDrawer";
import { AuthProvider } from "@/context/AuthContext";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://anakupto.vercel.app"),
  title: {
    default: "Anakupto | Websites for Bands and Musicians",
    template: "%s | Anakupto",
  },
  description:
    "Anakupto is a Dallas studio that builds websites for bands and musicians: shows, music, merch and press in one fast site, with real-time 3D that turns your record into a world.",
  openGraph: {
    type: "website",
    siteName: "Anakupto",
    title: "Anakupto | Websites for Bands and Musicians",
    description: "Websites for bands and musicians, with real-time 3D that turns your record into a world.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="lenis">
      <body className={`${outfit.variable} antialiased bg-background text-foreground`}>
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
