"use client";
import { homeCopy } from "@/lib/shop";
import { useState, useEffect, useRef } from "react";
import { Trust, Questions } from "@/components/More";
import { BoxIcon, Buy, useShop } from "@/components/Shop";

import Image from "next/image";
import {
  Heart,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Instagram,
  Menu,
  X,
  MapPin,
  Fish,
  Package,
  Truck,
  Droplets,
  MessageCircle,
} from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import Aquarium from "@/components/Aquarium";
import { BRAND_CONFIG } from "@/lib/config";

import { buildWhatsAppLink, getGeneralWhatsAppMessage } from "@/lib/whatsapp";

const tags = ["all", "beginner", "colourful", "pair", "shrimp"] as const;

export default function Page() {
  const { lang } = useT();
  // ML: needs native review
  const copy = (en: string, ml: string) => (lang === "en" ? en : ml);
  const { stock, open, catalog } = useShop();
  const { products: PRODUCTS, categories, content } = catalog;
  const [saved, setSaved] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    const init = setTimeout(() => {
      for (const [key, apply] of [
        ["mfh-saved", setSaved],
        ["mfh-history", setRecent],
      ] as const) {
        try {
          const ids = JSON.parse(localStorage.getItem(key) || "[]");
          if (Array.isArray(ids))
            apply(ids.filter((id) => PRODUCTS.some((p) => p.id === id)));
        } catch {}
      }
    }, 0);
    return () => clearTimeout(init);
  }, [PRODUCTS]);
  function favourite(id: string) {
    const ids = saved.includes(id)
      ? saved.filter((n) => n !== id)
      : [id, ...saved];
    setSaved(ids);
    try {
      localStorage.setItem("mfh-saved", JSON.stringify(ids));
    } catch {}
  }
  const [query, search] = useState("");
  const [sort, sortBy] = useState("");
  const photos = PRODUCTS.map((p) => p.images[0]);
  const productImage = (i: number) => photos[i] || photos[0];
  const species = categories
    .map((c) => PRODUCTS.findIndex((p) => p.categoryId === c.id))
    .filter((i) => i >= 0);
  const categoryNames = species.map(
    (i) => categories.find((c) => c.id === PRODUCTS[i].categoryId)!.name[lang],
  );
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.04 },
    );
    document.querySelectorAll(".pad").forEach((el) => {
      if (el.id !== "home") {
        el.classList.add("reveal");
        observer.observe(el);
      }
    });
    return () => observer.disconnect();
  }, []);

  const [filter, select] = useState("all");
  const [expanded, expand] = useState(false);
  const [scrolled, scroll] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const gallery = useRef<HTMLDialogElement>(null);
  const [photo, setPhoto] = useState(0);
  useEffect(() => {
    const update = () => scroll(window.scrollY > 45);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  const whatsapp = buildWhatsAppLink(getGeneralWhatsAppMessage(lang));
  const order = copy("Order on WhatsApp", "വാട്സാപ്പിൽ ഓർഡർ ചെയ്യൂ");
  const links = [
    ["home", copy("Home", "ഹോം")],
    ["species", copy("Fish & Shrimp", "മത്സ്യങ്ങളും ചെമ്മീനും")],
    ["about", copy("About", "ഞങ്ങളെക്കുറിച്ച്")],
    ["contact", copy("Contact", "ബന്ധപ്പെടുക")],
  ];
  const navigation = links.map(([id, name]) => (
    <a key={id} href={"#" + id} onClick={() => menu.current?.close()}>
      {name}
    </a>
  ));
  const logo = (
    <a href="#home" className="brand">
      <Image
        src="/assets/logo/logo.png"
        unoptimized
        width={48}
        height={48}
        alt=""
      />
      Midhula Farm Hut
    </a>
  );
  const contact = (
    <a className="action" href={whatsapp}>
      <MessageCircle size={19} />
      {order}
    </a>
  );
  const labels = [
    copy("All", "എല്ലാം"),
    copy("Beginner-Friendly", "തുടക്കക്കാർക്ക് അനുയോജ്യം"),
    copy("High Colour & Show Grade", "നല്ല നിറമുള്ള ഷോ ഗ്രേഡ്"),
    copy("Breeding Pairs & Trios", "ബ്രീഡിംഗ് ജോഡികൾ (Pairs)"),
    copy("Shrimps & Invertebrates", "ചെമ്മീനുകളും ചെറുജീവികളും"),
  ];
  const filtered = PRODUCTS.map((p, i) => ({ ...p, i }))
    .filter(
      (p) =>
        filter === "all" ||
        (filter === "saved" && saved.includes(p.id)) ||
        (filter === "recent" && recent.includes(p.id)) ||
        (filter === "available" && (stock[p.id]?.available ?? p.inStock)) ||
        p.categoryId === filter ||
        p.tags.some((tag) => tag === filter),
    )
    .filter((p) =>
      [
        p.name.en,
        p.name.ml,
        ...Object.values(
          categories.find((t) => t.id === p.categoryId)?.name || {},
        ),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  if (sort === "name")
    filtered.sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  else if (sort === "price")
    filtered.sort(
      (a, b) =>
        (stock[a.id]?.price ?? Infinity) - (stock[b.id]?.price ?? Infinity),
    );
  else if (filter === "recent")
    filtered.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  else filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
  const showTools = expanded || PRODUCTS.length <= 4;
  function choose(id: string) {
    select(id);
    search("");
    expand(true);
    document.getElementById("collection")?.scrollIntoView();
  }
  function movePhoto(step: number) {
    setPhoto((i) => (i + step + photos.length) % photos.length);
  }
  return (
    <>
      <a className="skip" href="#collection">
        {copy("Skip to products", "ഉൽപ്പന്നങ്ങളിലേക്ക്")}
      </a>
      <header className={scrolled ? "solid" : ""}>
        <div className="wrap bar">
          {logo}
          <nav>{navigation}</nav>
          <div className="controls">
            <LanguageToggle />
            <BoxIcon />
            {contact}
            <button
              className="hamburger"
              aria-label={copy("Menu", "മെനു")}
              onClick={() => menu.current?.showModal()}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog aria-label={copy("Menu", "മെനു")} ref={menu} className="mobile">
        <button
          aria-label={copy("Close", "അടയ്ക്കൂ")}
          onClick={() => menu.current?.close()}
        >
          <X />
        </button>
        {navigation}
        <LanguageToggle />
        {contact}
      </dialog>
      <main>
        <section id="home">
          <Aquarium />
          <div className="wrap intro">
            <div className="eyebrow">
              <MapPin size={16} />
              {copy("Nooluvally, Thrissur, Kerala", "നൂലുവള്ളി, തൃശ്ശൂർ, കേരളം")}
            </div>
            <h1>
              {content["title" + lang] || homeCopy["title" + lang]}
              <br />
              <span>
                {content["accent" + lang] || homeCopy["accent" + lang]}
              </span>
            </h1>
            <p>{content["intro" + lang] || homeCopy["intro" + lang]}</p>
            <div className="actions">
              <a className="action" href="#species">
                {copy("Browse Fish", "മത്സ്യങ്ങൾ കാണൂ")}
                <ArrowDown size={19} />
              </a>
              {contact}
            </div>
          </div>
          <div className="wrap footline">
            <a aria-label="Instagram" href={BRAND_CONFIG.socials.instagram.url}>
              <Instagram size={19} />
              Instagram
            </a>
            <a className="scroll" href="#species">
              <ArrowDown size={17} />
              {copy("Scroll to explore", "താഴേക്ക്")}
            </a>
          </div>
        </section>
        <div aria-hidden="true" className="band">
          <div>
            {Array.from({ length: 4 }, () => categoryNames)
              .flat()
              .map((n, i) => (
                <span key={i}>
                  <Fish />
                  {n}
                </span>
              ))}
          </div>
        </div>
        <section className="wrap pad" id="species">
          <h2>{copy("Explore by species", "ഇനങ്ങൾ കാണൂ")}</h2>
          <div className="tiles">
            {species.map((i, j) => (
              <button key={i} onClick={() => choose(PRODUCTS[i].categoryId)}>
                <Image unoptimized src={productImage(i)} fill alt="" />
                <span>
                  {categoryNames[j]}
                  <ArrowUpRight />
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className="wrap pad" tabIndex={-1} id="collection">
          <h2>{copy("Find your fish", "ഇഷ്ടമുള്ള ഇനം കണ്ടെത്തൂ")}</h2>
          <div className="searchbar">
            <input
              type="search"
              aria-label={copy("Search fish", "തിരയൂ")}
              placeholder={copy(
                "Search fish, shrimp and more…",
                "മത്സ്യങ്ങൾ തിരയൂ…",
              )}
              value={query}
              onChange={(e) => {
                search(e.target.value);
                expand(true);
              }}
            />
            <select
              aria-label={copy("Sort", "ക്രമം")}
              value={sort}
              onChange={(e) => sortBy(e.target.value)}
            >
              <option value="">{copy("Featured", "തിരഞ്ഞെടുത്തവ")}</option>
              <option value="name">{copy("Name A–Z", "അക്ഷരക്രമം")}</option>
              {Object.values(stock).some((s) => s.price != null) && (
                <option value="price">{copy("Price ↑", "വില ↑")}</option>
              )}
            </select>
          </div>
          <div className="filters">
            {tags.map((id, i) => (
              <button
                key={id}
                aria-pressed={filter === id}
                onClick={() => {
                  select(id);
                  expand(id !== "all");
                }}
              >
                {labels[i]}
              </button>
            ))}
            {showTools && (
              <>
                <button
                  aria-pressed={filter === "available"}
                  onClick={() => choose("available")}
                >
                  {copy("In stock", "ലഭ്യമാണ്")}
                </button>
                <button
                  aria-pressed={filter === "saved"}
                  onClick={() => choose("saved")}
                >
                  {copy("Saved", "സൂക്ഷിച്ചവ")} · {saved.length}
                </button>
                {!!recent.length && (
                  <button
                    aria-pressed={filter === "recent"}
                    onClick={() => choose("recent")}
                  >
                    {copy("Recently viewed", "അടുത്തിടെ കണ്ടവ")}
                  </button>
                )}
              </>
            )}
          </div>
          {!filtered.length && (
            <button className="outlineBtn" onClick={() => choose("all")}>
              {copy("No matches · Reset filters", "ഫലമില്ല · വീണ്ടും തിരയുക")}
            </button>
          )}
          <div className="gridfish">
            {filtered.slice(0, expanded ? filtered.length : 4).map((p, k) => (
              <article
                key={p.id}
                className="card"
                style={{ animationDelay: k * 45 + "ms" }}
              >
                <a href={"/products/" + p.slug}>
                  <Image
                    unoptimized
                    width={500}
                    height={350}
                    src={productImage(p.i)}
                    alt=""
                  />
                  <strong>{p.name[lang]}</strong>
                </a>
                {showTools && (
                  <button
                    className="saveFish"
                    aria-label={copy("Save ", "സൂക്ഷിക്കുക ") + p.name[lang]}
                    aria-pressed={saved.includes(p.id)}
                    onClick={() => favourite(p.id)}
                  >
                    <Heart
                      size={18}
                      fill={saved.includes(p.id) ? "currentColor" : "none"}
                    />
                  </button>
                )}
                <Buy p={p} />
              </article>
            ))}
          </div>
          {filtered.length > 4 && (
            <button className="action mt-7" onClick={() => {
              if (expanded) {
                select("all");
                search("");
              }
              expand(!expanded);
            }}>
              {expanded
                ? copy("Show less", "ചുരുക്കുക")
                : copy("View all", "എല്ലാം കാണൂ")}
              <ArrowRight size={17} />
            </button>
          )}
          <p className="note">
            {copy(
              "Illustrative images. Ask for current photos and availability before ordering.",
              "ചിത്രങ്ങൾ മാതൃക മാത്രം. ഓർഡർ ചെയ്യുന്നതിനു മുമ്പ് ഫോട്ടോയും ലഭ്യതയും ചോദിക്കൂ.",
            )}
          </p>
        </section>
        <section className="wrap pad story" id="about">
          <Image
            unoptimized
            width={600}
            height={400}
            src="/assets/products/ram-cichlid.webp"
            alt="Blue Ram"
          />
          <div>
            <h2>{copy("Our hatchery", "ഞങ്ങളുടെ ഫാം")}</h2>
            <p>{content["story" + lang] || homeCopy["story" + lang]}</p>
            {contact}
          </div>
        </section>
        <section className="dark shipping" id="shipping">
          <div className="wrap pad">
            <h2>{copy("Packed with care", "കരുതലോടെ പാക്ക് ചെയ്യുന്നു")}</h2>
            <div className="steps">
              <i />
              {[Fish, Droplets, Package, Truck].map((Icon, i) => (
                <div key={i}>
                  <Icon size={32} />
                  {
                    [
                      copy("Selection", "തിരഞ്ഞെടുക്കൽ"),
                      copy("Oxygen bag", "ഓക്സിജൻ ബാഗ്"),
                      copy("Protective box", "സുരക്ഷിത പെട്ടി"),
                      copy("Courier", "കൊറിയർ"),
                    ][i]
                  }
                </div>
              ))}
            </div>
            <p>{content["shipping" + lang] || homeCopy["shipping" + lang]}</p>
          </div>
        </section>
        <Trust />
        <section className="wrap pad gallery">
          <h2>{copy("Aquarium gallery", "അക്വേറിയം ചിത്രങ്ങൾ")}</h2>
          <div className="gridfish">
            {photos.slice(0, 8).map((n, i) => (
              <button
                key={PRODUCTS[i].id}
                onClick={() => {
                  setPhoto(i);
                  gallery.current?.showModal();
                }}
              >
                <Image
                  unoptimized
                  width={400}
                  height={300}
                  src={productImage(i)}
                  alt={PRODUCTS[i].name[lang]}
                />
              </button>
            ))}
          </div>
        </section>
        <dialog
          aria-label={copy("Aquarium gallery", "അക്വേറിയം ചിത്രങ്ങൾ")}
          ref={gallery}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") movePhoto(-1);
            if (e.key === "ArrowRight") movePhoto(1);
          }}
        >
          <Image
            unoptimized
            width={750}
            height={500}
            src={productImage(photo)}
            alt={PRODUCTS[photo].name[lang]}
          />
          <div className="bar p-4">
            <button
              aria-label={copy("Previous", "മുൻപുള്ളത്")}
              onClick={() => movePhoto(-1)}
            >
              <ArrowLeft />
            </button>
            {PRODUCTS[photo].name[lang]}
            <button
              aria-label={copy("Next", "അടുത്തത്")}
              onClick={() => movePhoto(1)}
            >
              <ArrowRight />
            </button>
            <button
              aria-label={copy("Close", "അടയ്ക്കൂ")}
              onClick={() => gallery.current?.close()}
            >
              <X />
            </button>
          </div>
        </dialog>
        <Questions />
      </main>
      <footer id="contact" className="dark">
        <div className="wrap pad">
          <h2>{copy("Ready to order?", "ഓർഡർ ചെയ്യണോ?")}</h2>
          {contact}
          <p>
            {process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
              ? "+" + process.env.NEXT_PUBLIC_WHATSAPP_NUMBER.replace(/\D/g, "")
              : BRAND_CONFIG.contact.whatsappFormatted}{" "}
            · Nooluvally, Thrissur, Kerala
          </p>
          <details className="terms">
            <summary>
              {copy("Ordering, delivery & privacy", "ഓർഡർ, ഡെലിവറി, സ്വകാര്യത")}
            </summary>
            <p>
              {copy(
                "A request does not reserve stock. Confirm the price, courier route, dispatch date and live arrival terms before paying. Contact the farm with your reference for cancellations, refunds or delivery issues.",
                "അപേക്ഷ നൽകിയാൽ സ്റ്റോക്ക് മാറ്റിവയ്ക്കില്ല. പണം നൽകും മുമ്പ് വിലയും കൊറിയർ വിവരങ്ങളും നിബന്ധനകളും ഉറപ്പാക്കുക. റദ്ദാക്കാനോ പണം തിരികെ ലഭിക്കാനോ റഫറൻസ് സഹിതം ബന്ധപ്പെടുക.",
              )}
            </p>
            <p>
              {copy(
                "This browser saves language, favourites, recent items, your box and the last tracking code. Tracked requests store a delivery area and any contact details you enter. Keep the reference private. Contact the farm to correct or remove your details. WhatsApp opens a draft you can review before sending.",
                "ഭാഷയും ഇഷ്ടപ്പെട്ട ഇനങ്ങളും കണ്ടവയും ബോക്സും അവസാന റഫറൻസും ബ്രൗസറിൽ സൂക്ഷിക്കും. അപേക്ഷയിൽ നൽകിയ സ്ഥലവും ബന്ധപ്പെടാനുള്ള വിവരങ്ങളും ഫാം സൂക്ഷിക്കും. റഫറൻസ് സ്വകാര്യമായി വയ്ക്കുക. തിരുത്താനോ നീക്കാനോ ഫാമുമായി ബന്ധപ്പെടുക.",
              )}
            </p>
          </details>
          <div className="footnav">
            {navigation}
            <button onClick={() => open()}>
              {copy("Track request", "അപേക്ഷയുടെ സ്ഥിതി")}
            </button>
          </div>
          <div className="bar">
            {logo}
            <a aria-label="Instagram" href={BRAND_CONFIG.socials.instagram.url}>
              <Instagram />
            </a>
            <a href="#home" aria-label={copy("Top", "മുകളിൽ")}>
              <ArrowUp />
            </a>
          </div>
        </div>
        {scrolled && (
          <a className="float" href={whatsapp} aria-label="WhatsApp">
            <MessageCircle />
          </a>
        )}
      </footer>
    </>
  );
}
