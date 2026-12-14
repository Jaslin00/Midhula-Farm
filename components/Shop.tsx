"use client";
import {
  useCallback,
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
  ReactNode,
} from "react";
import {
  ShoppingBag,
  X,
  Minus,
  Plus,
  MessageCircle,
  Trash2,
  Check,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useT } from "@/lib/i18n/provider";
import type { Catalog, Order } from "@/lib/shop";
import { Product } from "@/data/products";
import { StockMap, Basket, readBasket, statuses } from "@/lib/shop";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type Context = {
  catalog: Catalog;
  items: Basket;
  stock: StockMap;
  open: (p?: Product) => void;
};
const ShopContext = createContext<Context | null>(null);
export function useShop() {
  return useContext(ShopContext)!;
}
export function useCopy() {
  const { lang } = useT();
  // ML: needs native review
  return (en: string, ml: string) => (lang === "ml" ? ml : en);
}
export function BoxIcon() {
  const { items, open } = useShop();
  const c = useCopy();
  return (
    <button
      className="bag"
      aria-label={
        c("Courier Box", "കൊറിയർ ബോക്സ്") +
        " · " +
        Object.values(items).reduce((a, b) => a + b, 0)
      }
      onClick={() => open()}
    >
      <ShoppingBag size={21} />
      <small>{Object.values(items).reduce((a, b) => a + b, 0)}</small>
    </button>
  );
}
export function Buy({ p }: { p: Product }) {
  const { stock, items, open } = useShop();
  const c = useCopy();
  const { lang } = useT();
  const available = stock[p.id]?.available ?? p.inStock;
  const amount = stock[p.id] ? stock[p.id].price : p.price;
  return (
    <div className="buy">
      <small>
        {!available
          ? c("Unavailable", "ലഭ്യമല്ല")
          : amount
            ? "₹" + amount
            : c("Ask price", "വില ചോദിക്കൂ")}
      </small>
      <div>
        <button disabled={!available} onClick={() => open(p)}>
          {items[p.id] ? <Check size={16} /> : <Plus size={16} />}
          {items[p.id] ? c("View box", "ബോക്സ് കാണൂ") : c("Add to box", "ചേർക്കൂ")}
        </button>
        <a
          aria-label={c("Ask on WhatsApp", "വാട്സാപ്പിൽ ചോദിക്കൂ")}
          href={buildWhatsAppLink(
            c(
              "Hi Midhula Farm Hut, I'm interested in " +
                p.name.en +
                ". Is it available?",
              "നമസ്കാരം, " + p.name[lang] + " ലഭ്യമാണോ?",
            ),
          )}
        >
          <MessageCircle size={19} />
        </a>
      </div>
    </div>
  );
}
const cartKey = "midhula_box_v2";
export function Shop({
  children,
  catalog,
}: {
  children: ReactNode;
  catalog: Catalog;
}) {
  const PRODUCTS = catalog.products;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [items, setItems] = useState<Basket>({});
  const [ready, setReady] = useState(false);
  const [stock, setStock] = useState<StockMap>({});
  const [synced, setSynced] = useState(false);
  const sequence = useRef(0);
  const [enabled, enable] = useState(false);
  const [destination, setDestination] = useState("");
  const [order, setOrder] = useState<Order>();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const key = useRef("");
  const [copied, setCopied] = useState(false);
  const [submitted, submittedId] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const { lang } = useT();
  const c = useCopy();
  const refresh = useCallback(
    async function refresh() {
      const ticket = ++sequence.current;
      try {
        const response = await fetch("/api/shop", { cache: "no-store" });
        if (!response.ok) throw Error();
        const data = await response.json();
        if (ticket !== sequence.current) return;
        setSynced(data.enabled);
        const next: StockMap = { ...data.stock };
        if (data.enabled)
          for (const item of PRODUCTS)
            if (!next[item.id])
              next[item.id] = { available: false, quantity: 0, price: null };
        setStock(next);
        enable(data.enabled);
      } catch {
        if (ticket === sequence.current) {
          setSynced(false);
          enable(false);
        }
      }
    },
    [PRODUCTS],
  );
  useEffect(() => {
    const init = window.setTimeout(() => {
      try {
        const old = JSON.parse(
          localStorage.getItem("midhula_courier_cart_v1") || "[]",
        );
        const migrated = Array.isArray(old)
          ? Object.fromEntries(old.map((i) => [i?.product?.id, i?.quantity]))
          : {};
        setItems(
          readBasket(
            JSON.parse(localStorage.getItem(cartKey) || "null") ?? migrated,
            PRODUCTS,
          ),
        );
        setCode(localStorage.getItem("farm_reference") || "");
      } catch {}
      setReady(true);
      refresh();
    }, 0);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(init);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [PRODUCTS, refresh]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(cartKey, JSON.stringify(items));
      } catch {}
  }, [items, ready]);
  function reset() {
    setOrder(undefined);
    key.current = "";
    submittedId("");
    setError("");
  }
  function change(id: string, n: number) {
    reset();
    setItems((prev) => readBasket({ ...prev, [id]: n }, PRODUCTS));
  }
  function open(p?: Product) {
    if (p && !items[p.id]) change(p.id, 1);
    dialog.current?.showModal();
    refresh();
  }
  const list = PRODUCTS.filter((p) => items[p.id]);
  const maxUnits = (p: Product) =>
    Math.min(
      99,
      stock[p.id] ? (stock[p.id].quantity ?? 99) : (p.quantity ?? 99),
    );
  const blocked = list.some(
    (p) =>
      (synced && !stock[p.id]) ||
      !(stock[p.id]?.available ?? p.inStock) ||
      items[p.id] > maxUnits(p),
  );
  const subtotal = list.reduce((sum: number | null, p) => {
    const price = stock[p.id] ? stock[p.id].price : p.price;
    return sum == null || price == null ? null : sum + price * items[p.id];
  }, 0);
  async function submit(action: "track" | "request") {
    if (busy) return;
    if (
      (action === "request" &&
        phone.trim() &&
        !/^\+?[0-9 ()-]+$/.test(phone.trim())) ||
      (action === "request" &&
        phone.trim() &&
        !/^\d{7,15}$/.test(phone.replace(/\D/g, "")))
    ) {
      setError(
        c(
          "Check the phone number or leave it blank.",
          "ഫോൺ നമ്പർ പരിശോധിക്കുക അല്ലെങ്കിൽ ഒഴിവാക്കുക.",
        ),
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (action === "request" && !key.current)
        key.current = crypto.randomUUID();
      const response = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "track"
            ? { action, id: code.trim() }
            : {
                action,
                items,
                destination,
                name,
                phone,
                id: key.current,
              },
        ),
      });
      if (response.status === 503) {
        setError(
          c(
            "Service temporarily unavailable. Check your reference before retrying.",
            "സേവനം താൽക്കാലികമായി ലഭ്യമല്ല. റഫറൻസ് പരിശോധിക്കുക.",
          ),
        );
        return;
      }
      if (response.status === 429) {
        setError(
          c(
            "Please wait five minutes before retrying.",
            "അഞ്ച് മിനിറ്റ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.",
          ),
        );
        return;
      }
      if (response.status === 409) {
        setError(
          c(
            "Stock changed. Review the available units before trying again.",
            "ലഭ്യത മാറി. എണ്ണം പരിശോധിക്കുക.",
          ),
        );
        refresh();
        return;
      }
      if (response.status === 404) {
        setError(
          c(
            "No request found. Check the reference code.",
            "റഫറൻസ് നമ്പർ പരിശോധിക്കുക.",
          ),
        );
        return;
      }
      if (!response.ok) throw Error();
      const result = await response.json();
      if (action === "request") {
        submittedId(result.id);
        refresh();
      }
      setCopied(false);
      setOrder(result);
      setCode(result.id);
      try {
        localStorage.setItem("farm_reference", result.id);
      } catch {}
    } catch {
      setError(
        c(
          "Check your reference or availability and try again.",
          "റഫറൻസും ലഭ്യതയും പരിശോധിക്കൂ.",
        ),
      );
      refresh();
    } finally {
      setBusy(false);
    }
  }
  const message = [
    c(
      "Hi Midhula Farm Hut, please confirm price and availability.",
      "നമസ്കാരം, വിലയും ലഭ്യതയും അറിയിക്കാമോ?",
    ),
    ...list.map((p) => p.name[lang] + " × " + items[p.id]),
    destination,
    order?.id === submitted ? order.id : undefined,
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <ShopContext.Provider value={{ items, stock, open, catalog }}>
      {children}
      <dialog
        ref={dialog}
        className="drawer"
        aria-label={c("Courier Box", "കൊറിയർ ബോക്സ്")}
      >
        <div className="bar">
          <h3>{c("Courier Box", "കൊറിയർ ബോക്സ്")}</h3>
          <button
            onClick={() => dialog.current?.close()}
            aria-label={c("Close", "അടയ്ക്കുക")}
          >
            <X />
          </button>
        </div>
        {!list.length && (
          <Link
            className="action"
            href="/#collection"
            onClick={() => dialog.current?.close()}
          >
            {c("Browse fish", "മത്സ്യങ്ങൾ കാണൂ")}
            <ArrowRight />
          </Link>
        )}
        {list.map((p) => (
          <div className="line" key={p.id}>
            <Image
              src={p.images[0]}
              unoptimized
              width={68}
              height={64}
              alt=""
            />
            <div>
              {p.name[lang]}
              {synced &&
                (!stock[p.id]?.available || stock[p.id]?.quantity != null) && (
                  <small className="stockHint">
                    {!stock[p.id]?.available
                      ? c("Unavailable", "ലഭ്യമല്ല")
                      : c("Available units", "ലഭ്യമായ എണ്ണം") +
                        " · " +
                        maxUnits(p)}
                  </small>
                )}
              <div className="qty">
                <button
                  aria-label={c("Decrease", "കുറയ്ക്കുക")}
                  disabled={busy}
                  onClick={() => change(p.id, items[p.id] - 1)}
                >
                  <Minus size={16} />
                </button>
                {items[p.id]}
                <button
                  disabled={busy || items[p.id] >= maxUnits(p)}
                  aria-label={c("Increase", "കൂട്ടുക")}
                  onClick={() => change(p.id, items[p.id] + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
            <button
              aria-label={c("Remove", "ഒഴിവാക്കുക")}
              disabled={busy}
              onClick={() => change(p.id, 0)}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {list.length > 0 && (
          <>
            <button
              className="underline"
              disabled={busy}
              onClick={() => {
                reset();
                setItems({});
              }}
            >
              {c("Clear box", "എല്ലാം നീക്കൂ")}
            </button>
            {subtotal != null && (
              <p>
                <b>
                  {c("Subtotal before shipping", "കൊറിയർ ചാർജ് ഒഴികെ")} ₹
                  {subtotal}
                </b>
              </p>
            )}
            <label>
              {c("Delivery PIN or district", "പിൻകോഡ് അല്ലെങ്കിൽ ജില്ല")}
              <input
                disabled={busy}
                value={destination}
                maxLength={80}
                onChange={(e) => {
                  reset();
                  setDestination(e.target.value);
                }}
              />
            </label>
            {enabled && (
              <>
                <label>
                  {c("Name (optional)", "പേര് (ഐച്ഛികം)")}
                  <input
                    disabled={busy}
                    maxLength={100}
                    value={name}
                    autoComplete="name"
                    onChange={(e) => {
                      reset();
                      setName(e.target.value);
                    }}
                  />
                </label>
                <label>
                  {c(
                    "Phone for tracked requests (optional)",
                    "ഫോൺ നമ്പർ (ഐച്ഛികം)",
                  )}
                  <input
                    disabled={busy}
                    maxLength={24}
                    value={phone}
                    type="tel"
                    autoComplete="tel"
                    onChange={(e) => {
                      reset();
                      setPhone(e.target.value);
                    }}
                  />
                </label>
              </>
            )}
            {blocked ? (
              <p>
                {c(
                  "Reduce quantities or remove unavailable items.",
                  "ലഭ്യമല്ലാത്തവ ഒഴിവാക്കൂ.",
                )}
              </p>
            ) : (
              <>
                <a className="action" href={buildWhatsAppLink(message)}>
                  {c("Enquire on WhatsApp", "വാട്സാപ്പിൽ ചോദിക്കൂ")}
                </a>
                {enabled && (
                  <button
                    className="outlineBtn"
                    disabled={busy || !destination.trim() || !!submitted}
                    onClick={() => submit("request")}
                  >
                    {c("Create tracked request", "അപേക്ഷ രജിസ്റ്റർ ചെയ്യൂ")}
                  </button>
                )}
              </>
            )}
          </>
        )}
        {enabled && (
          <>
            <label>
              {c("Track a request", "അപേക്ഷയുടെ സ്ഥിതി")}
              <input
                placeholder={c("Reference code", "റഫറൻസ് നമ്പർ")}
                disabled={busy}
                maxLength={36}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setOrder(undefined);
                }}
              />
            </label>
            <button disabled={!code || busy} onClick={() => submit("track")}>
              {c("Check status", "സ്ഥിതി അറിയൂ")} →
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {order && (
          <div className="receipt" role="status">
            <strong>
              {c(
                statuses[order.status],
                ["ലഭിച്ചു", "സ്ഥിരീകരിച്ചു", "പാക്ക് ചെയ്തു", "അയച്ചു", "എത്തി", "റദ്ദാക്കി"][
                  order.status
                ],
              )}
            </strong>
            <br />
            <div className="refTools">
              <code>{order.id}</code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(order.id);
                    setCopied(true);
                  } catch {
                    setError(
                      c(
                        "Select the reference above and copy it.",
                        "റഫറൻസ് തിരഞ്ഞെടുത്ത് പകർത്തുക.",
                      ),
                    );
                  }
                }}
              >
                {copied
                  ? c("Copied", "പകർത്തി")
                  : c("Copy reference", "റഫറൻസ് പകർത്തുക")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrder(undefined);
                  setCode("");
                  setError("");
                  try {
                    localStorage.removeItem("farm_reference");
                  } catch {}
                }}
              >
                {c("Forget reference", "റഫറൻസ് നീക്കുക")}
              </button>
            </div>
            {order.tracking && (
              <div>
                {c("Courier reference", "കൊറിയർ നമ്പർ")} · {order.tracking}
              </div>
            )}
            {!!order.shipping && (
              <small>
                {c("Shipping included", "കൊറിയർ ചാർജ് ഉൾപ്പെടെ")} ₹
                {order.shipping}
              </small>
            )}
            {order.amount ? (
              <div>
                ₹{order.amount}{" "}
                {order.refundedAt
                  ? c("Refunded", "പണം തിരികെ നൽകി")
                  : order.paidAt
                    ? c("Paid", "പണം ലഭിച്ചു")
                    : ""}
              </div>
            ) : null}
            {Object.keys(order.items)
              .filter((id) => !PRODUCTS.some((p) => p.id === id))
              .map((id) => (
                <div key={id}>
                  {order.names?.[id] || id} × {order.items[id]}
                </div>
              ))}
            {PRODUCTS.filter((p) => order.items[p.id]).map((p) => (
              <div key={p.id}>
                {lang === "en"
                  ? order.names?.[p.id] || p.name.en
                  : p.name[lang]}{" "}
                × {order.items[p.id]}
              </div>
            ))}
            {order.payment && !order.paidAt && order.status === 1 && (
              <a href={order.payment} className="action">
                {c("Pay online", "ഓൺലൈനായി അടയ്ക്കൂ")}
              </a>
            )}
          </div>
        )}
      </dialog>
    </ShopContext.Provider>
  );
}
