import { storefront } from "@/lib/store";
export const dynamic = "force-dynamic";
import { Shop } from "@/components/Shop";
import "@fontsource-variable/outfit";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/noto-sans-malayalam";
import { LanguageProvider } from "@/lib/i18n/provider";
import "./globals.css";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const metadata = {
  metadataBase: new URL(base),
  robots: {
    index:
      !/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(base) &&
      process.env.NO_INDEX !== "1",
    follow: true,
  },
  title: "Midhula Farm Hut | Ornamental fish in Thrissur, Kerala",
  description:
    "Explore guppies, platies, cichlids, shrimp and crayfish from Nooluvally. Ask Midhula Farm Hut about prices and courier delivery.",
  openGraph: {
    images: ["/assets/hero/aquarium.webp"],
    locale: "en_IN",
    alternateLocale: "ml_IN",
  },
};
const business = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Midhula Farm Hut",
  url: base,
  telephone:
    "+" +
    (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918129120437").replace(
      /\D/g,
      "",
    ),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Nooluvally, Thrissur",
    addressRegion: "Kerala",
    addressCountry: "IN",
  },
  sameAs: ["https://www.instagram.com/midhula_farm_hut/"],
};
export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(business).replace(/</g, "\\u003c"),
          }}
        />
        <LanguageProvider>
          <Shop catalog={await storefront()}>{children}</Shop>
        </LanguageProvider>
      </body>
    </html>
  );
}
