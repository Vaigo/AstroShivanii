"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { DESK_OPEN, DESK_PRICE as PRICE } from "@/lib/config";

const LINE = {
  hi: ["लग्न कुंडली और नवांश", "23 वर्ग कुंडलियाँ", "130 शास्त्रीय योग", "विंशोत्तरी से योगिनी तक 28 दशाएँ", "गोचर और साढ़े साती", "सर्वतोभद्र और सुदर्शन चक्र", "घटनाओं से जन्म समय की जाँच", "षड्बल और अष्टकवर्ग", "जैमिनी", "केपी और प्रश्न अंक", "वर्षफल", "लाल किताब", "मुहूर्त, लग्न शुद्धि के साथ", "प्रश्न कुंडली", "कुंडली मिलान", "पूरे महीने का पंचांग", "आपके नाम से PDF रिपोर्ट"],
  en: ["Birth chart and navamsha", "23 divisional charts", "130 classical yogas", "28 dashas, Vimshottari to Yogini", "Transits and Sade Sati", "Sarvatobhadra and Sudarshana chakras", "The birth time checked against life events", "Shadbala and Ashtakavarga", "Jaimini", "KP and horary numbers", "Varshphal", "Lal Kitab", "Muhurta with the lagna checked", "Prashna", "Matching", "Panchang for the whole month", "PDF reports under your own name"],
};

/** The usual price crossed out, then the one an account pays now. A screen reader is told which is which. */
export const Was = ({ full, now, hi }: { full: number; now: number; hi: boolean }) => <>
  <s><span className="read-only">{hi ? "सामान्य दाम " : "Usual price "}</span>₹{full}</s> <b><span className="read-only">{hi ? "अभी " : "now "}</span>₹{now}</b>
</>;

/** What the first months cost less, in whole percent, never rounded up. */
export const OFF = Math.floor((1 - PRICE.intro / PRICE.full) * 100);

/** A band that runs across the page: what the desk holds. It stops under the pointer and for people who asked for less
 *  motion (globals.css), and is one link, so it is read out once. */
export function DeskBanner() {
  const { lang } = useI18n(), isHi = lang === "hi";
  if (!DESK_OPEN) return null;
  const list = (copy: number) => <span className="desk-run" aria-hidden={copy > 0 || undefined}>{LINE[isHi ? "hi" : "en"].map((x) => <span key={x}>{x}</span>)}</span>;
  return (
    <Link href="/astrologer/" className={`desk-banner${isHi ? " devanagari" : ""}`}>
      <strong>{isHi ? "ज्योतिषियों के लिए" : "For astrologers"}</strong>
      <span className="desk-window"><span className="desk-track">{list(0)}{list(1)}</span></span>
      <span className="desk-offer"><em>{isHi ? "शुरुआती ऑफ़र" : "Intro offer"}</em> <span><Was full={PRICE.full} now={PRICE.intro} hi={isHi} /> {isHi ? `महीना, पहले ${PRICE.months} महीने` : `a month for ${PRICE.months} months`}</span></span>
      <span className="desk-open">{isHi ? "डेस्क खोलें" : "Open the desk"}</span>
    </Link>
  );
}
