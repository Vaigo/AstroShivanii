"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { DESK_OPEN } from "@/lib/config";

/** The birth chart's own lines, so the button says what it is before it is read. */
const Kundli = () => (
  <svg viewBox="0 0 40 40" width={38} height={38} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8}>
    <path d="M2 2h36v36H2zM2 2l36 36M38 2 2 38M20 2l18 18-18 18L2 20z" />
  </svg>
);

/** The homepage's button for astrologers: the visitors' own buttons above it stay as they are. */
export function DeskButton() {
  const isHi = useI18n().lang === "hi";
  if (!DESK_OPEN) return null;
  return (
    <Link href="/astrologer/" className="desk-button">
      <Kundli />
      <span className={isHi ? "devanagari" : undefined}>
        <small>{isHi ? "आप ज्योतिषी हैं?" : "Are you an astrologer?"}</small>
        <strong>{isHi ? "ज्योतिष डेस्क खोलें" : "Open the Jyotish Desk"}</strong>
      </span>
      <b aria-hidden="true">→</b>
    </Link>
  );
}

const LINE = {
  hi: ["लग्न कुंडली और नवांश", "23 वर्ग कुंडलियाँ", "128 शास्त्रीय योग", "विंशोत्तरी से योगिनी तक 14 दशाएँ", "गोचर और साढ़े साती", "सर्वतोभद्र और सुदर्शन चक्र", "घटनाओं से जन्म समय की जाँच", "षड्बल और अष्टकवर्ग", "जैमिनी", "केपी और प्रश्न अंक", "वर्षफल", "लाल किताब", "मुहूर्त, लग्न शुद्धि के साथ", "प्रश्न कुंडली", "कुंडली मिलान", "पूरे महीने का पंचांग", "आपके नाम से PDF रिपोर्ट"],
  en: ["Birth chart and navamsha", "23 divisional charts", "128 classical yogas", "14 dashas, Vimshottari to Yogini", "Transits and Sade Sati", "Sarvatobhadra and Sudarshana chakras", "The birth time checked against life events", "Shadbala and Ashtakavarga", "Jaimini", "KP and horary numbers", "Varshphal", "Lal Kitab", "Muhurta with the lagna checked", "Prashna", "Matching", "Panchang for the whole month", "PDF reports under your own name"],
};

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
      <span className="desk-open">{isHi ? "डेस्क खोलें" : "Open the desk"}</span>
    </Link>
  );
}
