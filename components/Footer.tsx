"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { waLink, PHONE_NUMBER, CONTACT_EMAIL, SOCIAL, DESK_OPEN } from "@/lib/config";
import Icon from "./Icon";

/* Badge only on genuinely recent launches — remove when they stop being new. */
function NewBadge({ isHi }: { isHi: boolean }) {
  return <span className="footer-badge">{isHi ? "नया" : "NEW"}</span>;
}

export default function Footer() {
  const { t, lang } = useI18n();
  const isHi = lang === "hi";

  return (
    <footer className="footer" role="contentinfo">
      <div className="temple-skyline-band" aria-hidden="true" style={{ marginBottom: "1.25rem" }} />
      <div className="footer-om" aria-hidden="true">॥ ॐ ॥</div>

      <div className="footer-grid">
        <div className="footer-brand">
          <h3>Astrologer Shivanii</h3>
          <p className="devanagari" style={{ marginBottom: "0.6rem" }}>ज्योतिषाचार्य शिवानी</p>
          <p>
            <strong className="footer-brand-lead devanagari">सत्यं शिवं सुन्दरम्।</strong>{" "}
            {isHi
              ? "हिंदी और अंग्रेज़ी में पर्सनल वैदिक ज्योतिष परामर्श — सच्चा, साफ़, बिना डराए।"
              : "Personal Vedic astrology readings in Hindi & English — genuine, transparent, no fear-selling."}
          </p>
          <Link href="/about" className="footer-why">
            {isHi ? "शिवानी जी से मिलिए →" : "Meet Shivanii →"}
          </Link>

          <p className={`footer-connect-head${isHi ? " devanagari" : ""}`}>{isHi ? "कॉन्टैक्ट करें" : "Connect"}</p>
          <div className="footer-connect">
            <a
              href={waLink("Namaste! I found you via astroshivanii.com")}
              target="_blank" rel="noopener noreferrer"
              className="footer-social" aria-label="WhatsApp" title="WhatsApp"
            >
              <Icon name="message" size={15} />
            </a>
            <a href={`tel:${PHONE_NUMBER}`} className="footer-social" aria-label={isHi ? "कॉल करें" : "Call"} title={PHONE_NUMBER}>
              <Icon name="phone" size={15} />
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="footer-social" aria-label={isHi ? "ईमेल" : "Email"} title={CONTACT_EMAIL}>
              <Icon name="mail" size={15} />
            </a>
            {SOCIAL.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="me noopener noreferrer" className="footer-social" aria-label={s.name} title={s.name}>
                <Icon name={s.icon} size={15} />
              </a>
            ))}
          </div>
        </div>

        <nav className="footer-links" aria-label="Readings">
          <h4 className={isHi ? "devanagari" : undefined}>{isHi ? "परामर्श सेवाएं" : "Readings"}</h4>
          <ul>
            <li><Link href="/readings/birth-chart">{isHi ? "कुंडली की पूरी रिपोर्ट" : "Full Kundli Report"}</Link></li>
            <li><Link href="/readings/marriage-matching">{isHi ? "विवाह मिलान" : "Marriage Matching"}</Link></li>
            <li><Link href="/readings/annual-forecast">{isHi ? "वर्षफल" : "Annual Forecast"}</Link></li>
            <li><Link href="/readings/ask-one-question">{isHi ? "शिवानी जी से सीधे पूछें" : "Ask Shivanii Directly"}</Link></li>
            <li><Link href="/readings/live-consultation">{isHi ? "लाइव परामर्श" : "Live Consultation"}</Link></li>
            <li><Link href="/readings">{isHi ? "सभी परामर्श →" : "All Readings →"}</Link></li>
          </ul>
        </nav>

        <nav className="footer-links" aria-label="Paid tools">
          <h4 className={isHi ? "devanagari" : undefined}>{isHi ? "पेड टूल्स" : "Paid Tools"}</h4>
          <ul>
            {/* Badge shares a nowrap span with the price — an inline-block
                ignores a no-break space, so nowrap is what actually prevents
                the badge wrapping onto a line of its own. */}
            <li><Link href="/rashifal-2027">राशिफल 2027 PDF — <span style={{ whiteSpace: "nowrap" }}>₹28 <NewBadge isHi={isHi} /></span></Link></li>
            <li><Link href="/tools/shubh-muhurta">शुभ मुहूर्त — <span style={{ whiteSpace: "nowrap" }}>₹51 <NewBadge isHi={isHi} /></span></Link></li>
            <li><Link href="/tools/turant-uttar">तुरंत उत्तर — ₹149</Link></li>
            <li><Link href="/tools/numerology-suite">{isHi ? "अंक ज्योतिष सूट — ₹299" : "Numerology Suite — ₹299"}</Link></li>
            <li><Link href="/tools/palmistry">{isHi ? "हस्त रेखा" : "Palmistry (हस्त रेखा)"} — <span style={{ whiteSpace: "nowrap" }}>₹299 <NewBadge isHi={isHi} /></span></Link></li>
            <li><Link href="/tools/name-correction">{isHi ? "नाम सुधार — ₹501" : "Name Correction — ₹501"}</Link></li>
            <li><Link href="/tools/varshphal-yearly">{isHi ? "सालाना भविष्यफल — ₹499" : "Yearly Horoscope — ₹499"}</Link></li>
          </ul>
        </nav>

        <nav className="footer-links" aria-label="Free tools">
          <h4 className={isHi ? "devanagari" : undefined}>{isHi ? "फ्री टूल्स" : "Free Tools"}</h4>
          <ul>
            <li><Link href="/tools/kundli">{isHi ? "कुंडली / जन्म चार्ट" : "Kundli / Birth Chart"}</Link></li>
            <li><Link href="/tools/matching">{isHi ? "विवाह मिलान" : "Marriage Matching"}</Link></li>
            <li><Link href="/tools/kaal-sarp-dosha">{isHi ? "काल सर्प दोष" : "Kaal Sarp Dosha"}</Link></li>
            <li><Link href="/tools/sade-sati">{isHi ? "साढ़े साती जांच" : "Sade Sati Check"}</Link></li>
            <li><Link href="/tools/panchang">{isHi ? "आज का पंचांग" : "Today's Panchang"}</Link></li>
            <li><Link href="/tools/rashifal">{isHi ? "दैनिक राशिफल" : "Daily Rashifal"}</Link></li>
            <li><Link href="/tools/numerology">{isHi ? "अंक ज्योतिष" : "Numerology"}</Link></li>
            <li><Link href="/tools/tarot">{isHi ? "टैरो" : "Tarot Reading"}</Link></li>
            <li><Link href="/tools">{isHi ? "सभी मुफ़्त टूल्स →" : "All Free Tools →"}</Link></li>
          </ul>
        </nav>

        <nav className="footer-links" aria-label="Daily panchang">
          {/* Site-wide crawl paths into the daily/seasonal SEO page families —
              these routes live outside /tools and would otherwise be reachable
              only via sitemap. */}
          <h4 className="devanagari">{isHi ? "आज का समय" : "रोज़ देखें"}</h4>
          <ul>
            <li><Link href="/rahu-kaal" className="devanagari">आज का राहु काल</Link></li>
            <li><Link href="/choghadiya" className="devanagari">आज का चौघड़िया</Link></li>
            <li><Link href="/rashifal" className="devanagari">आज का राशिफल</Link></li>
            <li><Link href="/muhurta" className="devanagari">शुभ मुहूर्त 2027</Link></li>
            <li><Link href="/festivals-2027" className="devanagari">व्रत-त्योहार 2027</Link></li>
            <li><Link href="/vrat/ekadashi-2027" className="devanagari">एकादशी 2027</Link></li>
            <li><Link href="/gochar-2027" className="devanagari">ग्रह गोचर 2027</Link></li>
            <li><Link href="/grahan-2027" className="devanagari">ग्रहण 2027</Link></li>
          </ul>
        </nav>

        <nav className="footer-links" aria-label="Guides">
          <h4 className={isHi ? "devanagari" : undefined}>{isHi ? "सीखें" : "Learn"}</h4>
          <ul>
            <li><Link href="/guides/what-is-kundli">{isHi ? "कुंडली क्या है?" : "What is a Kundli?"}</Link></li>
            <li><Link href="/guides/kundli-matching-guna-milan">{isHi ? "गुण मिलान समझिए" : "Kundli Matching Explained"}</Link></li>
            <li><Link href="/guides/sade-sati-meaning">{isHi ? "साढ़े साती का सच" : "Sade Sati Meaning"}</Link></li>
            <li><Link href="/nakshatra">{isHi ? "27 नक्षत्र" : "27 Nakshatras"}</Link></li>
            <li><Link href="/rashi">{isHi ? "12 राशियां" : "12 Rashis"}</Link></li>
            <li><Link href="/guides">{isHi ? "सभी गाइड →" : "All Guides →"}</Link></li>
          </ul>
        </nav>

      </div>

      <div className="footer-bottom">
        <nav className="footer-info-row" aria-label="Information">
          <Link href="/about">{isHi ? "शिवानी जी के बारे में" : "About Shivanii"}</Link>
          {DESK_OPEN && <Link href="/astrologer">{isHi ? "ज्योतिषियों के लिए डेस्क" : "Desk for astrologers"}</Link>}
          <Link href="/faq">{isHi ? "आम सवाल" : "FAQ"}</Link>
          <Link href="/contact">{isHi ? "कॉन्टैक्ट" : "Contact"}</Link>
          <Link href="/privacy">{t("footer.privacy")}</Link>
          <Link href="/terms">{t("footer.terms")}</Link>
        </nav>
        <p style={{ marginBottom: "0.5rem" }}>{t("footer.disclaimer")}</p>
        <p style={{ marginTop: "0.75rem", color: "var(--muted-light)" }}>
          &copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span> AstroShivanii · Astrologer Shivanii. All rights reserved. · Powered by{" "}
          <a href="https://grahaapi.com" target="_blank" rel="noopener" style={{ color: "inherit" }}>GrahaAPI</a> ·{" "}
          <span className="devanagari">सत्यं शिवं सुन्दरम्</span>
        </p>
      </div>
    </footer>
  );
}
