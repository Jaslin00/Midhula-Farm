import { useEffect, useRef, useState, FormEvent } from "react";
import Image from "next/image";
import { Trash2, X, Upload, Save } from "lucide-react";
import {
  homeCopy,
  Dashboard,
  statuses,
  photos,
  productImage,
} from "@/lib/shop";

export type EditorState = {
  kind: "product" | "category" | "customer" | "update" | "content";
  id?: string;
};
export type Mutation = Record<string, unknown>;
const titles = {
  product: "product",
  category: "category",
  customer: "customer",
  update: "order",
  content: "storefront",
};
export default function Editor({
  edit,
  data,
  close,
  save,
}: {
  edit: EditorState;
  data: Dashboard;
  close: () => void;
  save: (body: Mutation) => Promise<void>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { kind, id } = edit;
  const product = data.products.find((p) => p.id === id);
  const customer = data.customers.find((c) => c.id === id);
  const category = data.categories.find((c) => c.id === id);
  const order = data.orders.find((o) => o.id === id);
  const [remove, confirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [image, pick] = useState(product?.images[0] || productImage(0));
  const [removed, removeImage] = useState<string[]>([]);
  const [upload, load] = useState("");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const body: Mutation = { ...Object.fromEntries(form), id, action: kind };
      if (kind === "product")
        Object.assign(body, {
          quantity:
            form.get("quantity") === "" ? null : Number(form.get("quantity")),
          upload,
          removed,
          image,
          available: form.has("available"),
          featured: form.has("featured"),
          tags: form.getAll("tags"),
          price: Number(form.get("price")) || null,
        });
      if (order)
        Object.assign(body, {
          status: Number(form.get("status")),
          amount: Number(form.get("amount")),
          paid: form.has("paid"),
          refunded: form.has("refunded"),
          shipping: Number(form.get("shipping")),
        });
      await save(remove ? { action: "delete", id, kind } : body);
      close();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function fileSelected(file?: File) {
    if (!file) return;
    if (file.size > 5000000) {
      setError("Choose a file smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    setBusy(true);
    reader.onload = () => {
      load(String(reader.result));
      setError("");
    };
    reader.onerror = () => setError("Could not read file.");
    reader.onloadend = () => setBusy(false);
    reader.readAsDataURL(file);
  }
  const bilingual = product?.name || category?.name;
  return (
    <dialog
      className="editor"
      ref={ref}
      aria-labelledby="editor-title"
      onCancel={close}
    >
      <form onSubmit={submit}>
        <div className="edHead">
          <h2 id="editor-title">
            {id || kind === "content" ? "Edit" : "Add"} {titles[kind]}
          </h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="edBody">
          {remove && (
            <div className="warning">
              Delete this {kind}? This action is permanent.
            </div>
          )}
          <fieldset hidden={remove} disabled={remove}>
            {kind === "product" && (
              <>
                <div className="fileRow">
                  <Image
                    src={upload || image}
                    unoptimized
                    width={116}
                    height={86}
                    alt="Product preview"
                  />
                  <label className="outline">
                    <Upload size={16} />
                    Upload photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => fileSelected(e.target.files?.[0])}
                    />
                  </label>
                </div>
                {product && (
                  <>
                    <small>
                      Up to five photos. A new upload becomes the cover. Select
                      existing photos to remove on save.
                    </small>
                    <div className="pick">
                      {product.images.map((url, i) => (
                        <button
                          key={url}
                          type="button"
                          aria-label={"Remove image " + (i + 1)}
                          aria-pressed={removed.includes(url)}
                          style={{ opacity: removed.includes(url) ? 0.32 : 1 }}
                          onClick={() =>
                            removeImage(
                              removed.includes(url)
                                ? removed.filter((u) => u !== url)
                                : [...removed, url],
                            )
                          }
                        >
                          <Image
                            unoptimized
                            width={50}
                            height={42}
                            src={url}
                            alt=""
                          />
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {!id && (
                  <div className="pick">
                    {photos.map((n, i) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={!upload && image === productImage(i)}
                        onClick={() => {
                          pick(productImage(i));
                          load("");
                        }}
                      >
                        <Image
                          src={productImage(i)}
                          alt={n}
                          unoptimized
                          width={50}
                          height={42}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            {kind === "customer" ? (
              <>
                <label>
                  Customer name
                  <input name="en" required defaultValue={customer?.name} />
                </label>
                <label>
                  Phone
                  <input
                    type="tel"
                    name="phone"
                    required
                    defaultValue={customer?.phone}
                  />
                </label>
                <label>
                  Private notes
                  <textarea name="notes" defaultValue={customer?.notes} />
                </label>
              </>
            ) : kind === "update" && order ? (
              <>
                <small>{order.id}</small>
                <b>{order.destination}</b>
                {Object.entries(order.items).map(([key, n]) => (
                  <div key={key}>
                    {order.names?.[key] ||
                      data.products.find((p) => p.id === key)?.name.en ||
                      key}{" "}
                    × {n}
                  </div>
                ))}
                <label>
                  Customer
                  <select defaultValue={order.customer || ""} name="customer">
                    <option value="">Guest</option>
                    {data.customers.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name} · {c.phone}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select name="status" defaultValue={order.status}>
                    {statuses.map((s, i) => (
                      <option key={s} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Courier reference
                  <input name="tracking" defaultValue={order.tracking} />
                </label>
                <label>
                  Total including shipping (₹)
                  <input
                    type="number"
                    min="0"
                    name="amount"
                    defaultValue={order.amount}
                  />
                </label>
                <label>
                  Shipping included in total (₹)
                  <input
                    name="shipping"
                    type="number"
                    min="0"
                    defaultValue={order.shipping ?? 0}
                  />
                </label>
                <label>
                  Stripe or Razorpay payment link
                  <input
                    name="payment"
                    type="url"
                    defaultValue={order.payment}
                  />
                </label>
                <label className="tick">
                  <input
                    type="checkbox"
                    name="paid"
                    defaultChecked={!!order.paidAt}
                  />
                  Payment received and verified
                </label>
                {order.paidAt && (
                  <label className="tick">
                    <input
                      type="checkbox"
                      name="refunded"
                      defaultChecked={!!order.refundedAt}
                    />
                    Full refund verified externally
                  </label>
                )}
                <button
                  className="outline"
                  type="button"
                  onClick={() => window.print()}
                >
                  Print saved order
                </button>
                <section className="printOrder">
                  <h2>Midhula Farm Hut</h2>
                  <p>Order summary · {order.id}</p>
                  <p>
                    {order.destination} · {statuses[order.status]}
                  </p>
                  {Object.entries(order.items).map(([pid, n]) => (
                    <p key={pid}>
                      {order.names?.[pid] || pid} × {n}
                    </p>
                  ))}
                  <p>Shipping included ₹{order.shipping || 0}</p>
                  <strong>
                    Total ₹{order.amount || 0} ·{" "}
                    {order.refundedAt
                      ? "Refunded"
                      : order.paidAt
                        ? "Paid"
                        : "Unpaid"}
                  </strong>
                  <p>{order.tracking}</p>
                </section>
              </>
            ) : kind === "content" ? (
              <>
                <small>Clear a field to use its original text.</small>
                {Object.entries({
                  title: "Hero headline",
                  accent: "Highlighted line",
                  intro: "Introduction",
                  story: "Hatchery story",
                  shipping: "Shipping note",
                }).map(([key, title]) => (
                  <section key={key}>
                    <b>{title}</b>
                    {["en", "ml"].map((lang) => (
                      <label key={lang}>
                        {lang === "en" ? "English" : "മലയാളം"}
                        <textarea
                          name={key + lang}
                          rows={key === "title" || key === "accent" ? 1 : 3}
                          maxLength={
                            key === "title" || key === "accent" ? 35 : 1000
                          }
                          defaultValue={
                            data.content[key + lang] || homeCopy[key + lang]
                          }
                        />
                      </label>
                    ))}
                  </section>
                ))}
              </>
            ) : (
              <>
                <label>
                  Name
                  <input
                    name="en"
                    required
                    maxLength={100}
                    defaultValue={bilingual?.en}
                  />
                </label>
                <label>
                  Malayalam name
                  <input
                    name="ml"
                    maxLength={100}
                    defaultValue={bilingual?.ml}
                  />
                </label>
              </>
            )}
            {kind === "product" && (
              <>
                <div className="pair">
                  <label>
                    Category
                    <select
                      name="categoryId"
                      defaultValue={product?.categoryId}
                    >
                      {data.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name.en}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Unit
                    <select name="unit" defaultValue={product?.unit || "piece"}>
                      {["piece", "pair", "trio", "pack of 5"].map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Available units (optional)
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    max="1000000"
                    placeholder="Untracked"
                    defaultValue={product?.quantity ?? ""}
                  />
                  <small>
                    One unit is one piece, pair, trio or pack. Confirmation
                    deducts stock.
                  </small>
                </label>
                <label>
                  Price (₹)
                  <input
                    name="price"
                    type="number"
                    min="1"
                    placeholder="Ask price"
                    defaultValue={product?.price ?? ""}
                  />
                </label>
                <div className="pair">
                  <label className="tick">
                    <input
                      name="available"
                      type="checkbox"
                      defaultChecked={
                        product?.listed ?? product?.inStock ?? true
                      }
                    />
                    Available
                  </label>
                  <label className="tick">
                    <input
                      name="featured"
                      type="checkbox"
                      defaultChecked={product?.featured}
                    />
                    Featured
                  </label>
                </div>
                <label>
                  Description
                  <textarea
                    name="description"
                    defaultValue={product?.description.en}
                  />
                </label>
                <label>
                  Malayalam description
                  <textarea
                    name="translation"
                    defaultValue={product?.description.ml}
                  />
                </label>
                <b>Shop filters</b>
                <div className="pair">
                  {(["beginner", "colourful", "pair", "shrimp"] as const).map(
                    (tag) => (
                      <label className="tick" key={tag}>
                        <input
                          name="tags"
                          type="checkbox"
                          value={tag}
                          defaultChecked={product?.tags.includes(tag)}
                        />
                        {tag}
                      </label>
                    ),
                  )}
                </div>
                <label>
                  Size
                  <input name="size" defaultValue={product?.size} />
                </label>
                <div className="pair">
                  <label>
                    Temperature
                    <input
                      name="temperature"
                      defaultValue={product?.temperature}
                    />
                  </label>
                  <label>
                    pH
                    <input name="phRange" defaultValue={product?.phRange} />
                  </label>
                </div>
              </>
            )}
          </fieldset>
        </div>
        {error && (
          <div className="warning" role="alert">
            {error}
          </div>
        )}
        <div className="edFoot">
          {id && !order && (
            <button
              type="button"
              className="danger"
              onClick={() => {
                confirm(!remove);
                setError("");
              }}
            >
              {remove ? (
                "Cancel"
              ) : (
                <>
                  <Trash2 size={16} />
                  Delete
                </>
              )}
            </button>
          )}
          <button
            className={remove ? "primary red" : "primary"}
            disabled={busy}
          >
            {remove ? (
              "Confirm deletion"
            ) : (
              <>
                <Save size={17} />
                Save changes
              </>
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
}
