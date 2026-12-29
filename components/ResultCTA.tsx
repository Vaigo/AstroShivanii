"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { waLink } from "@/lib/config";
import Icon from "./Icon";
import { carryQuestion } from "@/lib/askCarry";
import { MONEY_BACK } from "@/lib/trust";

interface ResultCTAProps {
  /** What the full personal reading covers — shown as an honest 🔒 list.
   *  Only list things Shivanii actually delivers. */
  locked?: Array<{ en: string; hi: string }>;
  /** Result-aware hook line shown above the buttons. */
  hook: { en: string; hi: string };
  /** Pre-filled WhatsApp message (already includes the user's result summary). */
  waText: string;
  /** The paid reading this tool naturally leads to. */
  reading: { href: string; labelEn: string; labelHi: string };
  /** Hide the "तुरंत उत्तर ₹149" button — set this on the Turant Uttar tool's
   *  own CTA, since offering that product from within itself is circular. */
  hideTurantUttar?: boolean;
  /** The question the visitor typed in this tool. The first button then takes it along to Shivanii's own form. */
  question?: string;
}

/** Shared conversion block for all free tools: honest locked list +
 *  result-aware hook + WhatsApp (pre-filled) + book-reading CTAs. */
export default function ResultCTA({ locked, hook, waText, reading, hideTurantUttar, question }: ResultCTAProps) {
  const { lang } = useI18n();
  const isHi = lang === "hi";

  return (
    <div className="no-print" style={{ marginTop: "1.25rem" }}>
      {locked && locked.length > 0 && (
        <div className="locked-box">
          <div className="locked-title">
            {reading.href === "/readings/birth-chart"
              ? (isHi ? "पूरी रिपोर्ट में और क्या मिलता है" : "What the full report adds")
              : (isHi ? "शिवानी जी के परामर्श में और क्या मिलता है" : "What the full personal reading adds")}
          </div>
          <ul className="locked-list">
            {locked.map((item, i) => (
              <li key={i}>
                <span className="locked-icon"><Icon name="lock" size={13} /></span>
                {isHi ? item.hi : item.en}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="soft-cta" style={{ marginTop: "1rem" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/shivanii-profile-240.webp" srcSet="/shivanii-profile-120.webp 120w, /shivanii-profile-240.webp 240w" sizes="72px" alt={isHi ? "ज्योतिषी शिवानी" : "Astrologer Shivanii"} width={72} height={72} loading="lazy" className="soft-cta-face" />
        {question && <p className="cta-question">{isHi ? "आपका सवाल: " : "Your question: "}“{question}”</p>}
        <p>{isHi ? hook.hi : hook.en}</p>
        {question && (
          <Link href="/book?reading=ask-one-question" className="btn btn-primary cta-main" onClick={() => carryQuestion(question)}>
            {isHi ? "यही सवाल शिवानी जी से पूछें ₹499" : "Ask Shivanii this question ₹499"}
          </Link>
        )}
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <a
            href={waLink(waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost"
          >
            {isHi ? "WhatsApp पर पूछें" : "Ask on WhatsApp"}
          </a>
          {!hideTurantUttar && (
            <Link href="/tools/turant-uttar" className={question ? "btn btn-ghost" : "btn btn-primary"}>
              {isHi ? "तुरंत उत्तर पाएं ₹149" : "Get Instant Answer ₹149"}
            </Link>
          )}
          {!question && (
            <Link href={reading.href} className="btn btn-ghost">
              {isHi ? reading.labelHi : reading.labelEn}
            </Link>
          )}
        </div>
        <p className="cta-note" style={{ fontSize: "0.75rem", marginTop: "0.6rem" }}>
          {question
            ? (isHi ? `${MONEY_BACK.hi}। आपका सवाल साथ जाएगा, दोबारा नहीं लिखना होगा।` : `${MONEY_BACK.en}. Your question goes along, no need to write it again.`)
            : (isHi
            ? "आपका रिज़ल्ट मैसेज में पहले से जुड़ा होगा"
            : "Your result summary is pre-filled in the message")}
        </p>
      </div>
    </div>
  );
}
