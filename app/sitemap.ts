import { storefront } from "@/lib/store";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["/", ...(await storefront()).products.map((p) => "/products/" + p.slug)].map(
    (path) => ({
      url: base + path,
    }),
  );
}
