import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import PatrikaFrame from "@/components/PatrikaFrame";
import Icon from "@/components/Icon";
import Lang from "@/components/Lang";
import ToolIcon, { ToolIconName } from "@/components/ToolIcon";
import { CATEGORIES } from "@/lib/turant-uttar-data";

export const metadata: Metadata = {
  title: "मुफ़्त ज्योतिष टूल्स: कुंडली, मिलान, टैरो — Free Astrology Tools",
  description:
    "जन्म कुंडली, कुंडली मिलान, आज का राशिफल, टैरो, साढ़े साती, लाल किताब और अंक ज्योतिष: मुफ़्त, बिना लॉगिन। Free Kundli, matching, tarot and numerology tools in Hindi.",
  alternates: { canonical: "/tools/" },
};

const TOOLS: Array<{ slug: ToolIconName; name: string; nameHi: string; desc: string; descHi: string }> = [
  { slug: "panchang",    name: "Panchang",              nameHi: "पंचांग",                desc: "Tithi, nakshatra, Rahu Kaal, Abhijit muhurta — any date, any city, plus a monthly calendar view",
    descHi: "तिथि, नक्षत्र, राहु काल और मुहूर्त, किसी भी तारीख और शहर का, पूरे महीने के कैलेंडर के साथ" },
  { slug: "kundli",      name: "Kundli / Birth Chart",  nameHi: "कुंडली / जन्म चार्ट",  desc: "North Indian chart, planetary positions, yogas, current dasha",
    descHi: "उत्तर भारतीय चार्ट, ग्रहों की स्थिति, योग और अभी चल रही दशा" },
  { slug: "baal-kundli", name: "Baal Kundli",           nameHi: "बाल कुंडली",           desc: "Free baby & child birth chart — naming syllable, temperament, health tendencies",
    descHi: "बच्चे की मुफ़्त कुंडली: नाम का पहला अक्षर और स्वभाव" },
  { slug: "matching",    name: "Marriage Matching",     nameHi: "गुण मिलान",             desc: "36-point Ashtakoot Guna Milan + Mangal Dosha check",
    descHi: "अष्टकूट के 36 गुण और मंगल दोष की जांच" },
  { slug: "rashifal",    name: "Daily Rashifal",        nameHi: "दैनिक राशिफल",          desc: "Today's horoscope for your moon sign (rashi)",
    descHi: "आपकी चंद्र राशि का आज का फल" },
  { slug: "numerology",  name: "Numerology",            nameHi: "अंक ज्योतिष",           desc: "Mulank, Bhagyank, Name Number, Lo Shu Grid, Karmic Numbers",
    descHi: "मूलांक, भाग्यांक, नामांक, लो शु ग्रिड और कार्मिक अंक" },
  { slug: "sade-sati",   name: "Sade Sati Check",       nameHi: "साढ़े साती जांच",         desc: "Is Saturn's 7.5-year period currently active for you?",
    descHi: "क्या शनि की साढ़े साती अभी आप पर चल रही है?" },
  { slug: "tarot",       name: "Tarot Reading",         nameHi: "टैरो कार्ड रीडिंग",       desc: "3-card Vedic tarot spread for your question",
    descHi: "आपके सवाल के लिए 3 कार्ड का टैरो" },
  { slug: "lal-kitab",          name: "Lal Kitab Calculator",         nameHi: "लाल किताब गणना",             desc: "Planetary houses, debts (karz), pakka ghar & remedies",
    descHi: "ग्रहों के भाव, ऋण, पक्का घर और उपाय" },
  { slug: "lucky-colors",       name: "Lucky Color Calculator",       nameHi: "शुभ रंग गणना",               desc: "Auspicious colors from your Lagna and Nakshatra lord",
    descHi: "लग्न और नक्षत्र स्वामी से आपके शुभ रंग" },
  { slug: "kaal-sarp-dosha",    name: "Kaal Sarp Dosha Checker",      nameHi: "काल सर्प दोष जांच",           desc: "Is Kaal Sarp Dosha present in your birth chart?",
    descHi: "क्या आपकी कुंडली में काल सर्प दोष है?" },
  { slug: "favorable-alphabet", name: "Favorable Alphabet",           nameHi: "शुभ अक्षर गणना",             desc: "Cornerstone & Capstone letter numerology from your name",
    descHi: "आपके नाम के पहले और आख़िरी अक्षर का अर्थ" },
  { slug: "personal-year",      name: "Personal Year Number",         nameHi: "व्यक्तिगत वर्षांक",           desc: "This year's dominant theme, ruling planet & gemstone",
    descHi: "इस साल का मुख्य विषय, ग्रह और रत्न" },
  { slug: "karmic-debt",        name: "Karmic Debt & Missing Numbers", nameHi: "कार्मिक ऋण व अनुपस्थित अंक", desc: "Karmic debt numbers plus missing & repeated number lessons",
    descHi: "कार्मिक ऋण, और नाम व जन्म-तिथि में छूटे या दोहराए अंक" },
];

export default function ToolsPage() {
  return (
    <section className="section">
      <div className="container">
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "Free Tools", nameHi: "निःशुल्क टूल्स" }]} />

        <h1 className="section-heading"><Lang hi="निःशुल्क वैदिक गणनाएं" en="Free Vedic Tools" /></h1>
        <p className="section-heading-hi devanagari"><Lang hi="बिना रजिस्ट्रेशन, हमेशा मुफ़्त" en="निःशुल्क वैदिक गणनाएं" /></p>
        <p style={{ textAlign: "center", color: "var(--muted)", marginBottom: "2rem", fontSize: "0.95rem" }}>
          <Lang
            hi="असली गणनाएं, उसी इंजन से जो शिवानी जी ख़ुद इस्तेमाल करती हैं।"
            en="Real calculations from the same engine Shivanii uses. No sign-up needed. Free forever."
          />
        </p>

        {/* ── Three-tier ladder — so a first-time visitor knows what each option is for ── */}
        <Reveal>
          <div
            style={{
              display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem", marginBottom: "2.5rem", maxWidth: "820px", marginLeft: "auto", marginRight: "auto",
            }}
          >
            {[
              { tag: "मुफ़्त", title: "निःशुल्क टूल्स", desc: "अपनी कुंडली में क्या है, यह देखें — बिना पैसे, बिना रजिस्ट्रेशन", tagEn: "Free", titleEn: "Free Tools", descEn: "See what's in your chart — no cost, no sign-up" },
              { tag: "₹149", title: "तुरंत उत्तर", desc: "एक खास सवाल का तुरंत, कुंडली-आधारित उत्तर", tagEn: "₹149", titleEn: "Turant Uttar", descEn: "One specific question, answered instantly from your chart" },
              { tag: "₹499+", title: "व्यक्तिगत परामर्श", desc: "शिवानी जी स्वयं आपकी पूरी स्थिति का गहन विश्लेषण करती हैं", tagEn: "₹499+", titleEn: "Personal Reading", descEn: "Shivanii herself studies your full situation in depth" },
            ].map((t, i) => (
              <div key={i} style={{ textAlign: "center", padding: "1rem", background: "rgba(201,154,58,0.06)", border: "1px solid rgba(201,154,58,0.25)", borderRadius: "2px" }}>
                <span style={{ display: "inline-block", fontSize: "0.7rem", fontWeight: 700, color: "var(--maroon)", background: "rgba(201,154,58,0.15)", padding: "0.15rem 0.5rem", borderRadius: "2px", marginBottom: "0.5rem" }}>
                  <Lang hi={t.tag} en={t.tagEn} />
                </span>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--maroon-deep)", marginBottom: "0.3rem" }}>
                  <Lang hi={t.title} en={t.titleEn} />
                </div>
                <p className="devanagari" style={{ fontSize: "0.82rem", color: "var(--ink-light)", margin: 0 }}><Lang hi={t.desc} en={t.descEn} /></p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* ── तुरंत उत्तर — featured above the free tools, questions clickable right here ── */}
        <Reveal>
          <PatrikaFrame style={{ marginBottom: "2.5rem", border: "1.5px solid var(--gold)" }}>
            <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
              <span style={{ display: "inline-block", background: "var(--gold)", color: "var(--maroon-deep)", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "2px", marginBottom: "0.6rem" }}>
                ₹149 · तुरंत उत्तर
              </span>
              <h2 style={{ fontSize: "1.4rem", marginBottom: "0.2rem" }}>तुरंत उत्तर पाएं</h2>
              <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                अपना प्रश्न चुनें — वास्तविक कुंडली-आधारित उत्तर मिनटों में
              </p>
            </div>

            <div className="tu-category-grid">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.key}
                  href={`/tools/turant-uttar?category=${cat.key}`}
                  className="tu-category-chip"
                  style={{ textDecoration: "none" }}
                >
                  <span className="tu-category-chip-icon"><Icon name={cat.icon} size={20} /></span>
                  <span className="tu-category-chip-text">{cat.chip.hi}</span>
                </Link>
              ))}
            </div>

            <p style={{ textAlign: "center", marginTop: "0.5rem" }}>
              <Link href="/tools/turant-uttar" style={{ fontSize: "0.85rem", color: "var(--maroon)", fontWeight: 600 }}>
                या अपना प्रश्न लिखें →
              </Link>
            </p>
          </PatrikaFrame>
        </Reveal>

        {/* ── Numerology Suite + Yearly Horoscope — featured, paid tools ── */}
        <Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem", marginBottom: "2.5rem" }}>
            <PatrikaFrame style={{ border: "1.5px solid var(--gold)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", height: "100%" }}>
                <div className="service-card-icon tool-card-icon"><ToolIcon name="numerology" size={36} /></div>
                <span style={{ display: "inline-block", background: "var(--gold)", color: "var(--maroon-deep)", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "2px", width: "fit-content" }}>
                  ₹299 · अंक ज्योतिष सूट
                </span>
                <h2 style={{ fontSize: "1.15rem", margin: 0 }}>प्रेम, करियर, व्यापार, विवाह</h2>
                <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: 0, flex: 1 }}>
                  आपके मूलांक व भाग्यांक से चार-आयामी अंक ज्योतिष रिपोर्ट, एक साथ
                </p>
                <Link href="/tools/numerology-suite" className="btn btn-primary" style={{ width: "100%" }}>
                  शुरू करें →
                </Link>
              </div>
            </PatrikaFrame>
            <PatrikaFrame style={{ border: "1.5px solid var(--gold)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", height: "100%" }}>
                <div className="service-card-icon tool-card-icon"><ToolIcon name="varshphal" size={36} /></div>
                <span style={{ display: "inline-block", background: "var(--gold)", color: "var(--maroon-deep)", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "2px", width: "fit-content" }}>
                  ₹1,499 · वार्षिक भविष्यफल
                </span>
                <h2 style={{ fontSize: "1.15rem", margin: 0 }}>आपका आने वाला वर्ष कैसा रहेगा?</h2>
                <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: 0, flex: 1 }}>
                  वर्षफल (सौर वापसी कुंडली) से करियर, धन, स्वास्थ्य व रिश्तों का पूर्ण विश्लेषण
                </p>
                <Link href="/tools/varshphal-yearly" className="btn btn-primary" style={{ width: "100%" }}>
                  शुरू करें →
                </Link>
              </div>
            </PatrikaFrame>
            <PatrikaFrame style={{ border: "1.5px solid var(--gold)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", height: "100%" }}>
                <div className="service-card-icon tool-card-icon"><ToolIcon name="name-correction" size={36} /></div>
                <span style={{ display: "inline-block", background: "var(--gold)", color: "var(--maroon-deep)", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "2px", width: "fit-content" }}>
                  ₹501 · नाम सुधार
                </span>
                <h2 style={{ fontSize: "1.15rem", margin: 0 }}>आपका नाम भाग्य के अनुकूल है?</h2>
                <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: 0, flex: 1 }}>
                  व्यक्तिगत, व्यापार या अन्य नाम — भाग्यांक-जीवन पथ मेल जांच व स्वाभाविक सुधार सुझाव
                </p>
                <Link href="/tools/name-correction" className="btn btn-primary" style={{ width: "100%" }}>
                  शुरू करें →
                </Link>
              </div>
            </PatrikaFrame>
            <PatrikaFrame style={{ border: "1.5px solid var(--gold)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", height: "100%" }}>
                <div className="service-card-icon tool-card-icon"><ToolIcon name="shubh-muhurta" size={36} /></div>
                <span style={{ display: "inline-block", background: "var(--gold)", color: "var(--maroon-deep)", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "2px", width: "fit-content" }}>
                  ₹51 · शुभ मुहूर्त
                </span>
                <h2 style={{ fontSize: "1.15rem", margin: 0 }}>गाड़ी, घर, नई शुरुआत — कब करें?</h2>
                <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: 0, flex: 1 }}>
                  आपकी कुंडली से जांचकर अगले 3 महीने की सबसे शुभ तारीखें — ताराबल, चंद्राष्टम व कारक ग्रह सहित
                </p>
                <Link href="/tools/shubh-muhurta" className="btn btn-primary" style={{ width: "100%" }}>
                  शुरू करें →
                </Link>
              </div>
            </PatrikaFrame>
            <PatrikaFrame style={{ border: "1.5px solid var(--gold)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", height: "100%" }}>
                <div className="service-card-icon tool-card-icon"><ToolIcon name="palmistry" size={36} /></div>
                <span style={{ display: "inline-block", background: "var(--gold)", color: "var(--maroon-deep)", fontSize: "0.7rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "2px", width: "fit-content" }}>
                  ₹299 · हस्त रेखा विश्लेषण
                </span>
                <h2 style={{ fontSize: "1.15rem", margin: 0 }}>आपकी हथेली क्या कहती है?</h2>
                <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: 0, flex: 1 }}>
                  तस्वीर से वास्तविक हस्त रेखा विश्लेषण — रेखाएं, पर्वत, बनावट, हर खोज के साथ ईमानदार भरोसे का स्तर
                </p>
                <Link href="/tools/palmistry" className="btn btn-primary" style={{ width: "100%" }}>
                  शुरू करें →
                </Link>
              </div>
            </PatrikaFrame>
          </div>
        </Reveal>

        <div className="grid-3">
          {TOOLS.map((tool, i) => (
            <Reveal key={tool.slug} delay={i * 60}>
              <Link href={`/tools/${tool.slug}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
                <div className="service-card" style={{ cursor: "pointer", height: "100%", display: "flex", flexDirection: "column" }}>
                  <div className="service-card-icon tool-card-icon">
                    <ToolIcon name={tool.slug} size={tool.slug === "kaal-sarp-dosha" ? 60 : 36} />
                  </div>
                  <div className="service-card-title"><Lang hi={tool.nameHi} en={tool.name} /></div>
                  <div className="service-card-title-hi devanagari"><Lang hi={tool.name} en={tool.nameHi} /></div>
                  <p className="service-card-desc"><Lang hi={tool.descHi} en={tool.desc} /></p>
                  <div style={{ marginTop: "auto" }}>
                    <span className="btn btn-ghost btn-sm"><Lang hi="मुफ़्त देखें →" en="Try Free →" /></span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="faq-cta" style={{ marginTop: "3rem" }}>
            <p style={{ color: "var(--ink-light)", marginBottom: "1rem", fontSize: "0.95rem" }}>
              <Lang
                hi="मुफ़्त टूल दिखाता है कि आपकी कुंडली में क्या है। शिवानी जी बताती हैं कि उसका आपके जीवन के लिए क्या अर्थ है।"
                en={<>A free tool shows you <em>what</em> is in your chart. A personal reading tells you <em>what it means for your life</em>.</>}
              />
            </p>
            <Link href="/book" className="btn btn-primary"><Lang hi="व्यक्तिगत परामर्श बुक करें" en="Book a Personal Reading" /></Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
