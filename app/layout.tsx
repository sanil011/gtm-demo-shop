import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";
import Header from "@/components/Header";
import { CartProvider } from "@/lib/cart-context";
import { EventsProvider } from "@/lib/events-context";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Demo Shop",
  description: "A small shop to demo GTM, server-side tagging, GA4 and Meta tracking",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
  // Needs the full URL. When it is set, GTM loads through our /metrics gateway (see proxy.ts)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      {gtmId && (
        <GoogleTagManager
          gtmId={gtmId}
          gtmScriptUrl={siteUrl ? `${siteUrl}/metrics/` : undefined}
        />
      )}
      <body className="flex min-h-full flex-col">
        <CartProvider>
          <EventsProvider>
            <Header />
            {children}
          </EventsProvider>
        </CartProvider>
      </body>
    </html>
  );
}
