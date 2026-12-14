"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  LayoutDashboard,
  Boxes,
  Package,
  Users,
  ChartNoAxesCombined,
  Layers,
  PanelsTopLeft,
  Store,
  LogOut,
  RefreshCw,
  Plus,
  Search,
  Menu,
  X,
  Pencil,
  LockKeyhole,
  Eye,
  EyeOff,
  IndianRupee,
  Download,
  ChevronRight,
  Fish,
  Inbox,
  CalendarDays,
  KeyRound,
} from "lucide-react";
import { Dashboard, statuses, Order } from "@/lib/shop";
import Editor, { EditorState, Mutation } from "./Editor";
import "./admin.css";
const pages = [
  "Overview",
  "Orders",
  "Products",
  "Categories",
  "Customers",
  "Reports",
  "Website",
];
const icons = [
  LayoutDashboard,
  Package,
  Fish,
  Layers,
  Users,
  ChartNoAxesCombined,
  PanelsTopLeft,
];
const colors = [
  "#108478",
  "#ffae48",
  "#7894ef",
  "#cf84cd",
  "#4abaca",
  "#cee06c",
];
const money = (n: number) => "₹" + n.toLocaleString("en-IN");
const farmCalendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dayKey = (iso: string) => farmCalendar.format(new Date(iso));
const date = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
const revenue = (records: Order[]) =>
  records.reduce(
    (sum, o) => sum + (o.paidAt && !o.refundedAt ? o.amount || 0 : 0),
    0,
  );
const brand = (
  <div className="identity">
    <Image
      unoptimized
      src="/assets/logo/logo.png"
      alt=""
      width={43}
      height={43}
    />
    <div>
      Midhula Farm Hut<small>Farm management</small>
    </div>
  </div>
);
function exportSales(records: Order[]) {
  const lines = [
    "Payment date,Order reference,Status,INR,Shipping included",
    ...records.map((o) =>
      [o.paidAt, o.id, statuses[o.status], o.amount, o.shipping || 0].join(","),
    ),
  ];
  const url = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/csv" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "farm-revenue.csv";
  a.click();
  URL.revokeObjectURL(url);
}
export default function Admin() {
  const [data, setData] = useState<Dashboard>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, notify] = useState("");
  const [show, toggle] = useState(false);
  const [page, setPage] = useState(0);
  const [edit, open] = useState<EditorState>();
  const [menu, expand] = useState(false);
  const [query, search] = useState("");
  const [filter, setFilter] = useState("");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    // Keep a long-running dashboard aligned with the farm's business day.
    const update = () =>
      setNow((previous) =>
        dayKey(new Date(previous).toISOString()) ===
        dayKey(new Date().toISOString())
          ? previous
          : Date.now(),
      );
    const timer = setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  const [period, setPeriod] = useState(30);
  const [changed, markChanged] = useState(false);
  const [notice, flash] = useState("");
  const send = useCallback(async (body: Mutation) => {
    const response = await fetch("/api/shop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        setData(undefined);
        open(undefined);
      }
      throw Error(result.error || "Please try again.");
    }
    markChanged(false);
    setData(body.action === "logout" ? undefined : result);
    notify("");
  }, []);
  async function run(body: Mutation) {
    setBusy(true);
    try {
      await send(body);
      if (body.action === "list") flash("Updated just now");
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    Promise.resolve()
      .then(() => send({ action: "list" }))
      .catch((e) => {
        if (e.message !== "Sign in to continue.") notify(e.message);
      })
      .finally(() => setLoading(false));
  }, [send]);
  useEffect(() => {
    const timer = setTimeout(() => flash(""), 2700);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (!data) return;
    const cancel = new AbortController();
    async function check() {
      if (document.hidden || busy) return;
      try {
        const r = await fetch("/api/shop", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "revision" }),
          signal: cancel.signal,
        });
        if (r.status === 401 && !cancel.signal.aborted) {
          setData(undefined);
          open(undefined);
          return;
        }
        if (r.ok) {
          const result = await r.json();
          if (!cancel.signal.aborted)
            markChanged(result.revision !== data?.revision);
        }
      } catch {}
    }
    const timer = setInterval(check, 30000);
    window.addEventListener("focus", check);
    return () => {
      cancel.abort();
      clearInterval(timer);
      window.removeEventListener("focus", check);
    };
  }, [data, busy]);
  function go(i: number) {
    setPage(i);
    search("");
    setFilter("");
    expand(false);
  }
  if (!data)
    return (
      <main className="farmAdmin signin">
        <section className="loginArt">
          {brand}
          <div>
            <small>NOOLUVALLY · THRISSUR</small>
            <h1>
              Midhula
              <br />
              Farm Hut
            </h1>
          </div>
        </section>
        <section className="loginSide">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run({
                action: "login",
                key: new FormData(e.currentTarget).get("key"),
              });
            }}
          >
            {brand}
            <div className="lock">
              <LockKeyhole size={26} />
            </div>
            <h2>Owner sign in</h2>
            <p>Manage your stock, orders and storefront.</p>
            <label htmlFor="key">Owner key</label>
            <div className="key">
              <KeyRound size={18} />
              <input
                id="key"
                name="key"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Enter your owner key"
              />
              <button
                type="button"
                aria-label={show ? "Hide key" : "Show key"}
                onClick={() => toggle(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && (
              <div role="alert" className="warning">
                {error}
              </div>
            )}
            <button className="primary" disabled={loading || busy}>
              {loading ? "Checking session…" : busy ? "Signing in…" : "Sign in"}
              <ArrowRight size={19} />
            </button>
            <Link href="/">
              <Store size={17} />
              Back to storefront
            </Link>
          </form>
        </section>
      </main>
    );
  const { products, categories, orders, customers } = data;
  const paid = orders.filter((o) => o.paidAt && !o.refundedAt);
  const available = products.filter((p) => p.inStock).length;
  const pending = orders.filter((o) => o.status === 0).length;
  const stats = [
    {
      name: "Net receipts",
      value: money(revenue(orders)),
      hint: paid.length + " paid orders",
      icon: IndianRupee,
      link: 5,
    },
    {
      name: "Orders",
      value: orders.length,
      hint: pending + " awaiting review",
      icon: Package,
      link: 1,
    },
    {
      name: "Products",
      value: products.length,
      hint: available + " available",
      icon: Boxes,
      link: 2,
    },
    {
      name: "Customers",
      value: customers.length,
      hint: "Saved contacts",
      icon: Users,
      link: 4,
    },
  ];
  const types = categories.map((c, i) => ({
    ...c,
    count: products.filter((p) => p.categoryId === c.id).length,
    color: colors[i % colors.length],
  }));
  const low = products.filter((p) => p.quantity != null && p.quantity <= 3);
  const stops = types
    .map((t) => {
      const start =
        (types.slice(0, types.indexOf(t)).reduce((sum, v) => sum + v.count, 0) *
          100) /
        products.length;
      const pos = start + (t.count * 100) / products.length;
      return t.color + " " + start + "% " + pos + "%";
    })
    .join(",");
  const matches = (...args: string[]) =>
    args.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  const owner = (o: Order) =>
    customers.find((c) => c.id === o.customer)?.name || "Guest";
  const rows =
    page === 0
      ? orders.slice(0, 5)
      : orders.filter(
          (o) =>
            (!filter || String(o.status) === filter) &&
            matches(o.id, o.destination, owner(o), o.tracking),
        );
  const shown = products.filter(
    (p) =>
      matches(p.name.en, p.name.ml, p.slug) &&
      (!filter ||
        (filter === "low"
          ? p.quantity != null && p.quantity <= 3
          : p.categoryId === filter)),
  );
  const addKind = page === 3 ? "category" : page === 4 ? "customer" : "product";
  // Group by the farm's calendar, independent of the device time zone.
  const days = new Map<string, Order[]>();
  for (const o of paid) {
    const key = dayKey(o.paidAt!);
    const bucket = days.get(key) ?? [];
    bucket.push(o);
    days.set(key, bucket);
  }

  const series = Array.from({ length: period }, (_, i) => {
    const iso = new Date(now - (period - 1 - i) * 86400000).toISOString();
    const sales = days.get(dayKey(iso)) ?? [];
    return { day: date(iso), amount: revenue(sales), sales };
  });
  const sales = series
    .flatMap((d) => d.sales)
    .sort((a, b) => b.paidAt!.localeCompare(a.paidAt!));
  const shippingTotal = sales.reduce((n, o) => n + (o.shipping || 0), 0);
  const max = Math.max(1, ...series.map((d) => d.amount));
  const empty = (text: string) => (
    <div className="blank">
      <Inbox size={27} />
      {text}
    </div>
  );
  const orderTable = rows.length ? (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            {[
              "Reference",
              "Customer",
              "Destination",
              "Status",
              "Amount",
              "",
            ].map((v) => (
              <th key={v}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id}>
              <td>
                <button onClick={() => open({ kind: "update", id: o.id })}>
                  #{o.id.slice(0, 8)}
                </button>
                <small>{date(o.created)}</small>
              </td>
              <td>{owner(o)}</td>
              <td>{o.destination}</td>
              <td>
                <span className={"chip state" + o.status}>
                  {statuses[o.status]}
                </span>
              </td>
              <td>
                {o.amount ? money(o.amount) : "—"}
                <small>
                  {o.refundedAt ? "Refunded" : o.paidAt ? "Paid" : "Unpaid"}
                </small>
              </td>
              <td>
                <button
                  aria-label="Edit order"
                  onClick={() => open({ kind: "update", id: o.id })}
                >
                  <Pencil size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    empty(
      orders.length
        ? "No matching orders"
        : "New tracked requests will appear here.",
    )
  );
  const productRow = (p: (typeof products)[number]) => (
    <button
      className="productRow"
      key={p.id}
      onClick={() => open({ kind: "product", id: p.id })}
    >
      <Image unoptimized src={p.images[0]} width={56} height={44} alt="" />
      <div>
        <b>{p.name.en}</b>
        <small>
          {types.find((t) => t.id === p.categoryId)?.name.en} ·{" "}
          {p.price ? money(p.price) : "Ask price"}
        </small>
      </div>
      <span className={"chip " + (p.inStock ? "" : "state5")}>
        {p.inStock
          ? p.quantity == null
            ? "Available"
            : p.quantity + " left"
          : "Unavailable"}
      </span>
      <ChevronRight size={16} />
    </button>
  );
  return (
    <div className="farmAdmin dashboard">
      {menu && (
        <button
          aria-label="Close menu"
          className="shade"
          onClick={() => expand(false)}
        />
      )}
      <aside className={menu ? "shown" : ""}>
        {brand}
        <small>WORKSPACE</small>
        {pages.map((label, i) => {
          const Icon = icons[i];
          return (
            <button
              key={label}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              <Icon size={19} />
              {label}
              {i === 1 && pending > 0 && <em>{pending}</em>}
            </button>
          );
        })}
        <div className="asideBase">
          <a href="/" target="_blank" rel="noreferrer">
            <Store size={18} />
            View storefront
            <ArrowUpRight size={15} />
          </a>
          <button
            onClick={() => {
              go(0);
              run({ action: "logout" });
            }}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
      <main>
        <div className="topbar">
          <button
            className="navOpen"
            aria-label="Menu"
            onClick={() => expand(true)}
          >
            <Menu />
          </button>
          <span>Workspace</span>
          <ChevronRight size={14} />
          <b>{pages[page]}</b>
          <button
            className="refresh"
            aria-label="Refresh data"
            disabled={busy}
            onClick={() => run({ action: "list" })}
          >
            <RefreshCw size={17} />
          </button>
          <div className="avatar">MF</div>Owner
        </div>
        <div className="desk">
          <div className="titleRow">
            <div>
              <h1>{page === 0 ? "Farm overview" : pages[page]}</h1>
              <small>
                <CalendarDays size={15} />
                {date(new Date(now).toISOString())}
              </small>
            </div>
            {[0, 2, 3, 4].includes(page) && (
              <button
                className="primary"
                onClick={() => open({ kind: addKind })}
              >
                <Plus size={18} />
                Add {addKind}
              </button>
            )}
            {page === 5 && (
              <button
                className="primary"
                disabled={!sales.length}
                onClick={() => exportSales(sales)}
              >
                <Download size={16} />
                Export CSV
              </button>
            )}
          </div>
          {changed && (
            <button className="warning" onClick={() => run({ action: "list" })}>
              New orders or changes available · Refresh
            </button>
          )}
          {error && <div className="warning">{error}</div>}
          {page === 0 && (
            <>
              {low.length > 0 && (
                <button
                  className="warning"
                  onClick={() => {
                    go(2);
                    setFilter("low");
                  }}
                >
                  Low stock · {low.length} listings with 3 units or fewer →
                </button>
              )}
              <div className="metrics">
                {stats.map(({ name, value, hint, icon: Icon, link }) => (
                  <button key={name} onClick={() => go(link)}>
                    <span>
                      <i>
                        <Icon size={19} />
                      </i>
                      {name}
                    </span>
                    <strong>{value}</strong>
                    <small>{hint}</small>
                  </button>
                ))}
              </div>
              <div className="split">
                <section className="panel">
                  <div className="panelHead">
                    <h2>Catalog mix</h2>
                    <button onClick={() => go(3)}>
                      Categories <ArrowRight size={15} />
                    </button>
                  </div>
                  <div className="mix">
                    <div
                      className="donut"
                      style={{ background: "conic-gradient(" + stops + ")" }}
                    >
                      <div>
                        <strong>{products.length}</strong>Products
                      </div>
                    </div>
                    <div className="legend">
                      {types.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => {
                            go(2);
                            setFilter(t.id);
                          }}
                        >
                          <i style={{ background: t.color }} />
                          {t.name.en}
                          <b>{t.count}</b>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
                <section className="panel">
                  <div className="panelHead">
                    <h2>Inventory</h2>
                    <button onClick={() => go(2)}>
                      View all <ArrowRight size={15} />
                    </button>
                  </div>
                  {[...products]
                    .sort((a, b) => Number(a.inStock) - Number(b.inStock))
                    .slice(0, 4)
                    .map(productRow)}
                </section>
              </div>
              <section className="panel">
                <div className="panelHead">
                  <h2>Recent orders</h2>
                  <button onClick={() => go(1)}>
                    View orders <ArrowRight size={15} />
                  </button>
                </div>
                {orderTable}
              </section>
            </>
          )}
          {page >= 1 && page <= 4 && (
            <section className="panel">
              <div className="tools">
                <label>
                  <Search size={17} />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                    placeholder={"Search " + pages[page].toLowerCase()}
                  />
                </label>
                {page <= 2 && (
                  <select
                    aria-label="Filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="">
                      {page === 1 ? "All statuses" : "All categories"}
                    </option>
                    {page === 2 && <option value="low">Low stock</option>}
                    {page === 1
                      ? statuses.map((s, i) => (
                          <option value={i} key={s}>
                            {s}
                          </option>
                        ))
                      : types.map((t) => (
                          <option value={t.id} key={t.id}>
                            {t.name.en}
                          </option>
                        ))}
                  </select>
                )}
              </div>
              {page === 1 && orderTable}
              {page === 2 &&
                (shown.length
                  ? shown.map(productRow)
                  : empty("No matching products"))}
              {page === 3 &&
                types
                  .filter((t) => matches(t.name.en, t.name.ml))
                  .map((t) => (
                    <button
                      key={t.id}
                      className="productRow"
                      onClick={() => open({ kind: "category", id: t.id })}
                    >
                      <i style={{ background: t.color }} />
                      <b>{t.name.en}</b>
                      <span>{t.count} products</span>
                      <Pencil size={16} />
                    </button>
                  ))}
              {page === 4 &&
                (customers.length
                  ? customers
                      .filter((c) => matches(c.phone, c.name))
                      .map((c) => {
                        const history = orders.filter(
                          (o) => o.customer === c.id,
                        );
                        return (
                          <button
                            className="productRow"
                            key={c.id}
                            onClick={() => open({ kind: "customer", id: c.id })}
                          >
                            <div>
                              <b>{c.name}</b>
                              <small>{c.phone}</small>
                            </div>
                            <span>
                              {history.length} orders ·{" "}
                              {money(revenue(history))}
                            </span>
                            <Pencil size={16} />
                          </button>
                        );
                      })
                  : empty(
                      "Add a customer or collect a phone number with a request.",
                    ))}
            </section>
          )}
          {page === 5 && (
            <section className="panel">
              <div className="panelHead">
                <h2>Payments received</h2>
                <select
                  value={period}
                  aria-label="Report period"
                  onChange={(e) => setPeriod(Number(e.target.value))}
                >
                  {[7, 30, 90].map((n) => (
                    <option key={n} value={n}>
                      Last {n} days
                    </option>
                  ))}
                </select>
              </div>
              <strong className="total">{money(revenue(sales))}</strong>
              <small>
                {sales.length} verified payments · India time · Full refunds
                excluded
              </small>
              <div className="breakdown">
                {[
                  ["Merchandise", money(revenue(sales) - shippingTotal)],
                  ["Shipping", money(shippingTotal)],
                  [
                    "Average order",
                    sales.length
                      ? money(Math.round(revenue(sales) / sales.length))
                      : "—",
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <small>{label}</small>
                    <b>{value}</b>
                  </div>
                ))}
              </div>
              <div className="histogram">
                {series.map((d) => (
                  <div
                    key={d.day}
                    title={d.day + " · " + money(d.amount)}
                    style={{
                      height: Math.max(1, (d.amount / max) * 100) + "%",
                    }}
                  />
                ))}
              </div>
              <div className="range">
                <small>{series[0].day}</small>
                <small>Today</small>
              </div>
              {!sales.length && <p>No verified payments for this period.</p>}
              {sales.map((o) => (
                <button
                  className="productRow"
                  key={o.id}
                  onClick={() => open({ kind: "update", id: o.id })}
                >
                  {date(o.paidAt)}
                  <b>{owner(o)}</b>
                  <span>{money(o.amount!)}</span>
                </button>
              ))}
            </section>
          )}
          {page === 6 && (
            <section className="panel sitePanel">
              <div className="panelHead">
                <h2>Homepage content</h2>
                <button onClick={() => open({ kind: "content" })}>
                  <Pencil size={15} />
                  Edit content
                </button>
              </div>
              <div className="sitePhoto">
                {data.content.titleen || "A Little Ocean"}
                <br />
                <span>{data.content.accenten || "of Your Own."}</span>
              </div>
              <p>
                Edit the English and Malayalam headline, introduction, hatchery
                story and shipping note.
              </p>
              <h3>Recent changes</h3>
              {data.recent?.map((r, i) => (
                <p key={i}>
                  {r.event} · {new Date(r.time).toLocaleString("en-IN")}
                </p>
              ))}
              {!data.recent?.length && <p>Saved edits will appear here.</p>}
            </section>
          )}
        </div>
      </main>
      {notice && <output role="status">{notice}</output>}
      {edit && (
        <Editor
          edit={edit}
          data={data}
          close={() => open(undefined)}
          save={async (body) => {
            await send({ ...body, revision: data.revision });
            flash(body.action === "delete" ? "Deleted" : "Changes saved");
          }}
        />
      )}
    </div>
  );
}
