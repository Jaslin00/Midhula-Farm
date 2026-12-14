import { storefront } from "@/lib/store";
import { notFound } from "next/navigation";
import Detail from "./Detail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const PRODUCTS = storefront().products;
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
  const PRODUCTS = storefront().products;
  const i = PRODUCTS.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  return <Detail i={i} />;
}
