"use client";
import { useRef, useEffect, useState } from "react";
import { ZoomIn, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useT } from "@/lib/i18n/provider";
import { BoxIcon, Buy, useCopy } from "@/components/Shop";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { useShop } from "@/components/Shop";

export default function Detail({ id }: { id: string }) {
  const { lang } = useT();
  const c = useCopy();
  const PRODUCTS = useShop().catalog.products;
  const i = PRODUCTS.findIndex((p) => p.id === id);
  const p = PRODUCTS[i];
  useEffect(() => {
    if (!p) return;
    try {
      const ids = JSON.parse(localStorage.getItem("mfh-history") || "[]");
      localStorage.setItem(
        "mfh-history",
        JSON.stringify(
          [p.id, ...ids.filter((id: string) => id !== p.id)].slice(0, 8),
        ),
      );
    } catch {}
  }, [p]);
  const productImage = (j: number) => PRODUCTS[j].images[0];
  const [photo, select] = useState(0);
  const view = useRef<HTMLDialogElement>(null);
  if (!p)
    return (
      <main className="wrap pad">
        <a href="">{c("Refresh product", "വീണ്ടും ശ്രമിക്കുക")}</a>
      </main>
    );
  return (
    <main className="detail">
      <div className="dark">
        <div className="wrap bar py-5">
          <Link href="/#collection">← {c("Collection", "ശേഖരം")}</Link>
          <LanguageToggle />
          <BoxIcon />
        </div>
      </div>
      <div className="wrap pad story">
        <div>
          <button
            className="zoom"
            onClick={() => view.current?.showModal()}
            aria-label={c("Zoom photo", "ചിത്രം വലുതാക്കൂ")}
          >
            <Image
              priority
              unoptimized
              src={p.images[photo] || productImage(i)}
              width={800}
              height={540}
              alt={p.name[lang]}
            />
            <ZoomIn />
          </button>
          {p.images.length > 1 && (
            <div className="fishPhotos">
              {p.images.map((src, n) => (
                <button
                  key={src}
                  aria-label={c("Photo ", "ചിത്രം ") + (n + 1)}
                  aria-pressed={photo === n}
                  onClick={() => select(n)}
                >
                  <Image width={68} height={54} unoptimized alt="" src={src} />
                </button>
              ))}
            </div>
          )}
          <dialog ref={view} aria-label={p.name[lang]}>
            <Image
              src={p.images[photo] || productImage(i)}
              unoptimized
              width={940}
              height={600}
              alt={p.name[lang]}
            />
            <div className="bar p-4">
              {p.name[lang]}
              <button
                aria-label={c("Close", "അടയ്ക്കൂ")}
                onClick={() => view.current?.close()}
              >
                <X />
              </button>
            </div>
          </dialog>
          <small>
            {c(
              "Illustrative image · ask for current photos",
              "മാതൃകാ ചിത്രം · ഇപ്പോഴത്തെ ഫോട്ടോ ചോദിക്കൂ",
            )}
          </small>
        </div>
        <div>
          <h1>{p.name[lang]}</h1>
          <p>{p.description[lang]}</p>
          <dl>
            {[
              [c("Size", "വലിപ്പം"), p.size],
              [c("Temperature", "താപനില"), p.temperature],
              ["pH", p.phRange],
              [c("Diet", "ആഹാരം"), p.diet?.[lang]],
            ]
              .filter(([, v]) => v)
              .map(([key, val]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
          </dl>
          <Buy p={p} />
        </div>
      </div>
      <div className="wrap pad">
        <h2>{c("You may also like", "ഇതും നോക്കൂ")}</h2>
        <div className="gridfish">
          {PRODUCTS.map((q, j) => ({ ...q, j }))
            .filter((q) => q.id !== p.id)
            .sort(
              (a, b) =>
                Number(b.categoryId === p.categoryId) -
                Number(a.categoryId === p.categoryId),
            )
            .slice(0, 4)
            .map((q) => (
              <a key={q.id} className="card" href={"/products/" + q.slug}>
                <Image
                  unoptimized
                  src={productImage(q.j)}
                  width={400}
                  height={280}
                  alt=""
                />
                <strong>{q.name[lang]}</strong>
              </a>
            ))}
        </div>
      </div>
    </main>
  );
}
