import { storefront } from "@/lib/store";
export const dynamic = "force-dynamic";
export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["/", ...storefront().products.map((p) => "/products/" + p.slug)].map(
    (path) => ({
      url: base + path,
    }),
  );
}
