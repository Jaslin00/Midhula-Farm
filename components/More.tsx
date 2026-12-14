"use client";
import { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Instagram,
  MessageCircle,
  Truck,
  Plus,
} from "lucide-react";

import { BRAND_CONFIG } from "@/lib/config";
import { useCopy, useShop } from "./Shop";
export function Trust() {
  const c = useCopy();
  const { open } = useShop();
  return (
    <section className="wrap pad">
      <h2>{c("Why shop with us?", "എന്തുകൊണ്ട് ഞങ്ങളുടെ ഫാം?")}</h2>
      <div className="bento">
        <a href={BRAND_CONFIG.socials.instagram.url}>
          <Instagram />
          <h3>Instagram</h3>
          {c("Follow the farm on Instagram", "ഇൻസ്റ്റഗ്രാമിൽ പിന്തുടരൂ")}
        </a>
        <a href="#contact">
          <MessageCircle />
          <h3>{c("Talk to the breeder", "ഫാമുമായി സംസാരിക്കൂ")}</h3>
          {c(
            "Ask about tank size, diet and compatible species.",
            "ടാങ്കിന്റെ വലിപ്പം, തീറ്റ, ഒരുമിച്ച് വളർത്താവുന്ന ഇനങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കൂ.",
          )}
        </a>
        <button onClick={() => open()}>
          <Truck />
          <h3>{c("Plan your delivery", "ഡെലിവറി അറിയൂ")}</h3>
          {c(
            "Check your PIN code and courier options with the farm.",
            "പിൻകോഡ് നൽകി കൊറിയർ സൗകര്യം അന്വേഷിക്കൂ.",
          )}
        </button>
      </div>
    </section>
  );
}
export function Questions() {
  const c = useCopy();
  const [index, setIndex] = useState(0);

  const faq = [
    [
      c("Which fish are good for beginners?", "തുടക്കക്കാർക്ക് ഏത് ഇനം തിരഞ്ഞെടുക്കാം?"),
      c(
        "Try the beginner filter. Share your tank size and current fish with us before choosing tank mates.",
        "തുടക്കക്കാർക്കുള്ള ഫിൽട്ടർ ഉപയോഗിക്കൂ. ടാങ്കിന്റെ വലിപ്പവും നിലവിലുള്ള ഇനങ്ങളും ഞങ്ങളെ അറിയിക്കൂ.",
      ),
    ],
    [
      c("Do you ship to my area?", "എന്റെ സ്ഥലത്ത് കൊറിയർ ലഭിക്കുമോ?"),
      c(
        "Send your PIN code on WhatsApp. We’ll confirm the route, dispatch date and courier charge.",
        "പിൻകോഡ് വാട്സാപ്പിൽ അയക്കൂ. കൊറിയർ സൗകര്യം, തീയതി, ചെലവ് എന്നിവ അറിയിക്കാം.",
      ),
    ],
    [
      c("How do I check the price?", "വില എങ്ങനെ അറിയാം?"),
      c(
        "Use the message button on a fish or share your whole Courier Box for a quote.",
        "ഇനത്തിന്റെ അടുത്തുള്ള സന്ദേശ ബട്ടൺ അമർത്തുക അല്ലെങ്കിൽ ബോക്സ് മുഴുവൻ അയക്കുക.",
      ),
    ],
    [
      c("How do I introduce new fish?", "പുതിയ മത്സ്യങ്ങളെ എങ്ങനെ ടാങ്കിൽ ഇടാം?"),
      c(
        "Ask for species-specific acclimation instructions before dispatch. Have a cycled tank ready and keep the lights dim on arrival.",
        "ഓരോ ഇനത്തിനുമുള്ള നിർദേശങ്ങൾ മുൻകൂട്ടി ചോദിക്കൂ. ടാങ്ക് സജ്ജമാക്കി വെളിച്ചം കുറയ്ക്കുക.",
      ),
    ],
  ];
  const tips = [
    c(
      "Share your tank volume and current species when you ask about compatibility.",
      "ഒരുമിച്ച് വളർത്താവുന്ന ഇനങ്ങൾ അറിയാൻ ടാങ്കിലെ വെള്ളത്തിന്റെ അളവും നിലവിലെ ഇനങ്ങളും അറിയിക്കുക.",
    ),
    c(
      "Check the size and water requirements on each listing before choosing a fish.",
      "തിരഞ്ഞെടുക്കുന്നതിന് മുമ്പ് ഓരോ ഇനത്തിന്റെയും വലിപ്പവും ജല ആവശ്യങ്ങളും പരിശോധിക്കുക.",
    ),
    c(
      "Ask the farm for a current photo and confirm whether the listing is for a single fish, pair or group.",
      "പുതിയ ചിത്രം ചോദിക്കുക. ഒന്നാണോ ജോഡിയാണോ കൂട്ടമാണോ എന്ന് ഉറപ്പാക്കുക.",
    ),
  ];
  return (
    <section className="wrap pad questions">
      <div className="reviews">
        <small>{c("Aquarium notes", "അക്വേറിയം കുറിപ്പുകൾ")}</small>
        <blockquote aria-live="polite">{tips[index]}</blockquote>
        <div className="bar">
          <button
            aria-label={c("Previous tip", "മുൻ നിർദേശം")}
            onClick={() => setIndex((index + tips.length - 1) % tips.length)}
          >
            <ArrowLeft />
          </button>
          {index + 1} / {tips.length}
          <button
            aria-label={c("Next tip", "അടുത്ത നിർദേശം")}
            onClick={() => setIndex((index + 1) % tips.length)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <div>
        <h2>{c("Common questions", "പതിവ് ചോദ്യങ്ങൾ")}</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
