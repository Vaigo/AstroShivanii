"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { waLink } from "@/lib/config";
import { MONEY_BACK } from "@/lib/trust";

/** A small card that introduces Shivanii on the pages people reach from Google, where nothing else says that a person
 *  answers here. `hi`/`en`: the question the page leaves open; `topic`: what the WhatsApp message says the visitor was
 *  reading; `hindiOnly`: for pages written in Hindi alone. */
export default function AskShivanii({ hi, en, topic, hindiOnly }: { hi: string; en?: string; topic: string; hindiOnly?: boolean }) {
  const isHi = useI18n().lang === "hi" || Boolean(hindiOnly);
  return (
    <aside className={`ask-card${isHi ? " devanagari" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/shivanii-profile-240.webp" srcSet="/shivanii-profile-120.webp 120w, /shivanii-profile-240.webp 240w, /shivanii-profile-360.webp 360w" sizes="84px" alt={isHi ? "ज्योतिषी शिवानी" : "Astrologer Shivanii"} width={84} height={84} loading="lazy" />
      <div>
        <h2>{isHi ? hi : en ?? hi}</h2>
        <p>
          {isHi
            ? "ज्योतिषी शिवानी जी ख़ुद आपकी कुंडली देखकर 24 घंटे में WhatsApp पर जवाब देती हैं।"
            : "Astrologer Shivanii studies your chart herself and answers on WhatsApp within 24 hours."}{" "}
          {isHi ? `${MONEY_BACK.hi}।` : `${MONEY_BACK.en}.`}
        </p>
        <div className="ask-card-buttons">
          <Link href="/book/?reading=ask-one-question" className="btn btn-primary">
            {isHi ? "अपना सवाल पूछें — ₹499" : "Ask your question — ₹499"}
          </Link>
          <a
            href={waLink(isHi
              ? `नमस्ते शिवानी जी! मैंने आपकी वेबसाइट पर "${topic}" देखा। मुझे पहले 10 मिनट की मुफ़्त बात करनी है।`
              : `Namaste Shivanii ji! I saw "${topic}" on your website. I would like the free 10-minute talk first.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            {isHi ? "पहले 10 मिनट मुफ़्त बात करें" : "Talk free for 10 minutes first"}
          </a>
        </div>
      </div>
    </aside>
  );
}
