"use client";

import React from "react";
import { useT } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className }: LanguageToggleProps) {
  const { lang, setLang } = useT();

  return (
    <div
      role="group"
      aria-label={lang === "ml" ? "ഭാഷ തിരഞ്ഞെടുക്കുക" : "Choose language"}
      className={cn(
        "inline-flex items-center p-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold text-brand-textLight select-none",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={cn(
          "px-3 py-1 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-amber",
          lang === "en"
            ? "bg-brand-amber text-brand-ink shadow-sm"
            : "text-white/70 hover:text-white hover:bg-white/5",
        )}
      >
        EN
      </button>

      <span className="text-white/30 px-0.5 text-[10px]">•</span>

      <button
        type="button"
        onClick={() => setLang("ml")}
        aria-pressed={lang === "ml"}
        className={cn(
          "px-3 py-1 rounded-full transition-all duration-200 font-ml text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-amber",
          lang === "ml"
            ? "bg-brand-amber text-brand-ink shadow-sm"
            : "text-white/70 hover:text-white hover:bg-white/5",
        )}
      >
        മല
      </button>
    </div>
  );
}
