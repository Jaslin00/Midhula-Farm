import type { PRODUCTS } from "@/data/products";
export const photos = [
  "guppy",
  "red-guppy",
  "dragon-guppy",
  "cherry-shrimp",
  "blue-shrimp",
  "platy",
  "yellow-cichlid",
  "ram-cichlid",
  "blue-crayfish",
  "white-crayfish",
];
export const productImage = (i: number) =>
  "/assets/products/" + photos[i] + ".webp";
export const statuses = [
  "Requested",
  "Confirmed",
  "Packed",
  "Dispatched",
  "Delivered",
  "Cancelled",
];
export type Stock = {
  quantity?: number | null;
  price: number | null;
  available: boolean;
};
export type StockMap = Record<string, Stock>;
export type Basket = Record<string, number>;
export type RequestRecord = {
  id: string;
  items: Basket;
  destination: string;
  status: number;
  payment: string;
  tracking: string;
};
export function readBasket(value: unknown, products: typeof PRODUCTS) {
  const valid: Basket = {};
  if (value && typeof value === "object") {
    for (const p of products) {
      const n = (value as Basket)[p.id];
      if (Number.isInteger(n) && n > 0 && n <= 99) valid[p.id] = n;
    }
  }
  return valid;
}
export type Category = { id: string; name: { en: string; ml: string } };
export type Catalog = {
  products: typeof PRODUCTS;
  categories: Category[];
  content: Record<string, string>;
};
export type Customer = {
  id: string;
  name: string;
  phone: string;
  notes: string;
};
export type Order = RequestRecord & {
  customer?: string;
  created?: string;
  paidAt?: string;
  refundedAt?: string;
  allocated?: Basket;
  shipping?: number;
  amount?: number;
  names?: Record<string, string>;
};
export type Dashboard = Catalog & {
  orders: Order[];
  customers: Customer[];
  revision: string;
  recent?: { time: string; event: string }[];
};

export const homeCopy: Record<string, string> = {
  titleen: "A Little Ocean",
  titleml: "നിങ്ങളുടെ സ്വന്തം",
  accenten: "of Your Own.",
  accentml: "കുഞ്ഞുകടൽ.",
  introen:
    "Discover ornamental fish and freshwater shrimp bred at our farm in Thrissur, Kerala. We ship by courier.",
  introml:
    "തൃശ്ശൂരിലെ ഞങ്ങളുടെ ഫാമിൽ വളർത്തുന്ന അലങ്കാര മത്സ്യങ്ങളെയും ശുദ്ധജല ചെമ്മീനുകളെയും പരിചയപ്പെടൂ. കൊറിയർ സൗകര്യം ലഭ്യമാണ്.",
  storyen:
    "We breed ornamental fish and freshwater invertebrates in Nooluvally, Thrissur. Tell us about your aquarium and we’ll help you choose a suitable species.",
  storyml:
    "തൃശ്ശൂർ നൂലുവള്ളിയിൽ ഞങ്ങൾ അലങ്കാര മത്സ്യങ്ങളെയും ചെമ്മീനുകളെയും വളർത്തുന്നു. നിങ്ങളുടെ അക്വേറിയത്തിന് അനുയോജ്യമായ ഇനം കണ്ടെത്താൻ ഞങ്ങൾ സഹായിക്കാം.",
  shippingen:
    "Message us with your PIN code to confirm delivery options and packing details.",
  shippingml: "കൊറിയർ സൗകര്യം അറിയാൻ നിങ്ങളുടെ പിൻകോഡ് അയക്കൂ.",
};
