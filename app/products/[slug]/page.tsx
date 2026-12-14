import { storefront } from "@/lib/store";
import { notFound } from "next/navigation";
import Detail from "./Detail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const PRODUCTS = (await storefront()).products;
  const i = PRODUCTS.findIndex((p) => p.slug === slug);
  if (i < 0) return {};
  const p = PRODUCTS[i];
  return {
    title: p.name.en + " | Midhula Farm Hut",
    description: p.description.en,
    alternates: { canonical: "/products/" + p.slug },
    openGraph: { images: [p.images[0]] },
  };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const PRODUCTS = (await storefront()).products;
  const i = PRODUCTS.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const p = PRODUCTS[i];
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name.en,
    description: p.description.en,
    image: p.images.map((src) => new URL(src, origin).href),
    sku: p.id,
    ...(p.price
      ? {
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "INR",
            availability:
              "https://schema.org/" + (p.inStock ? "InStock" : "OutOfStock"),
            url: new URL("/products/" + slug, origin).href,
          },
        }
      : {}),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ld).replace(/</g, "\\u003c"),
        }}
      />
      <Detail key={p.id} id={p.id} />
    </>
  );
}
