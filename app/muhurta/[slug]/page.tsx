import type { Metadata } from "next";
import Link from "next/link";
import EbookPromo from "@/components/EbookPromo";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import MuhurtaPastHider from "@/components/MuhurtaPastHider";
import {
  MUHURTA_PAGES,
  MONTHS_HI,
  muhurtaPageBySlug,
  muhurtaTitle,
  muhurtaDescription,
  SEASONAL_CAUTION,
  PURPOSE_COPY,
  fetchMuhurtaDates,
  type FinderDate,
} from "@/lib/muhurta-pages";
import { BAKE_DATE } from "@/lib/build-api";
import { KHARMAS_SPANS, choghadiyaHi, nakshatraHi, timeRangeHi, tithiHi } from "@/lib/panchang-words";

export function generateStaticParams() {
  return MUHURTA_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const def = muhurtaPageBySlug(slug);
  if (!def) return {};
  // the dates are fetched once per build (cached in lib/muhurta-pages.ts), so the description can name the
  // months the list really covers instead of a generic English line
  const dates = await fetchMuhurtaDates(def.purpose, def.year);
  return {
    title: muhurtaTitle(def),
    description: muhurtaDescription(def, dates),
    alternates: { canonical: `/muhurta/${def.slug}/` },
  };
}

const WEEKDAY_HI: Record<string, string> = {
  Sunday: "रविवार", Monday: "सोमवार", Tuesday: "मंगलवार", Wednesday: "बुधवार",
  Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार",
};

function monthKey(date: string): string {
  const [y, m] = date.split("-").map(Number);
  return `${MONTHS_HI[m - 1]} ${y}`;
}

function fmtDay(date: string, withYear = false): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS_HI[m - 1]}${withYear ? ` ${y}` : ""}`;
}

/** Purposes whose generic list skips kharmas, holashtak and adhik maas (backend _KHARMAS_PURPOSES). */
const KHARMAS_PURPOSES = new Set(["vehicle_purchase", "property_purchase", "business", "education"]);
/** What the purpose is, in a few everyday words, for the "why some days are missing" note. */
const WORK_HI: Record<string, string> = {
  vehicle_purchase: "गाड़ी-बाइक लेने", property_purchase: "ज़मीन-मकान लेने", business: "नया काम शुरू करने",
  education: "पढ़ाई शुरू करने",
};

/** "16 दिसंबर 2026 से 14 जनवरी 2027" */
function spanHi(from: string, to: string): string {
  return `${fmtDay(from, true)} से ${fmtDay(to, true)}`;
}

/** The best time of a day, in plain words: the first good window ("सुबह 7:05 से 8:23"). */
function bestTime(d: FinderDate): string {
  const s = d.auspicious_slots[0];
  return s ? timeRangeHi(s.start, s.end) : "—";
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const def = muhurtaPageBySlug(slug);
  if (!def) notFound();

  const dates = await fetchMuhurtaDates(def.purpose, def.year);
  const byMonth = new Map<string, FinderDate[]>();
  for (const d of dates) {
    const k = monthKey(d.date);
    if (!byMonth.has(k)) byMonth.set(k, []);
    byMonth.get(k)!.push(d);
  }

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: def.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  // When the list was computed (printed as "last computed", never as "today"), and the first few dates in it
  const computedOn = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const computedLabel = `${computedOn.getDate()} ${MONTHS_HI[computedOn.getMonth()]} ${computedOn.getFullYear()}`;
  // The "next shubh days" block runs on into next year (late in the year a 2026 page may have one date left);
  // the month tables below stay on this page's own year.
  const nextYearPage = MUHURTA_PAGES.find((p) => p.purpose === def.purpose && p.year === def.year + 1);
  const nextYearDates = nextYearPage ? await fetchMuhurtaDates(def.purpose, def.year + 1) : [];
  const upcoming = [...dates, ...nextYearDates].slice(0, 10);
  const today = BAKE_DATE;
  const kharmas = KHARMAS_PURPOSES.has(def.purpose)
    ? KHARMAS_SPANS.filter((k) => k.to >= today && k.from.slice(0, 4) <= String(def.year + 1)).slice(0, 2)
    : [];
  const copy = PURPOSE_COPY[def.purpose];

  return (
    <section className="section">
      <MuhurtaPastHider />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div className="container" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Muhurat ${def.year}`, href: "/muhurta" }, { name: def.hiTitle }]} />
        <h1 className="section-heading">{def.hiTitle}</h1>
        <p className="section-heading-hi devanagari">{def.hiHook}</p>

        {/* Wedding and housewarming lists still include Chaturmas/Kharmas dates (see SEASONAL_CAUTION): no
            "upcoming shubh days" highlight on those two page types until the finder screens them. */}
        {upcoming.length > 0 && !SEASONAL_CAUTION.has(def.purpose) && (
          <div className="devanagari" style={{ margin: "0 0 1.5rem" }}>
            <h2 className="guide-h2" style={{ textAlign: "center", marginBottom: "0.75rem" }}>अगली शुभ तारीखें</h2>
            {/* 10 are rendered; the page hider keeps the first 6 that are not in the past (data-mu-keep) */}
            <div data-mu-group data-mu-keep="6" className="mu-cards">
              {upcoming.map((d) => (
                <div key={d.date} data-mu-date={d.date} className="mu-card">
                  <div className="mu-card-date">
                    {fmtDay(d.date, d.date.slice(0, 4) !== String(def.year))}
                    {d.quality === "Excellent" && <span title="उत्तम" style={{ color: "var(--gold-bright)" }}> ★</span>}
                  </div>
                  <div className="mu-card-day">{WEEKDAY_HI[d.weekday] ?? d.weekday}</div>
                  <div className="mu-card-time">सबसे अच्छा समय: <strong>{bestTime(d)}</strong></div>
                </div>
              ))}
            </div>
            <p style={{ margin: "0.6rem 0 0", fontSize: "0.9rem", textAlign: "center" }}>
              पूरी सूची:{" "}
              {[...byMonth.entries()].map(([month, rows]) => (
                <span key={month} className="mu-mo" data-mu-month={`m-${rows[0].date.slice(0, 7)}`}>
                  <a href={`#m-${rows[0].date.slice(0, 7)}`} style={{ display: "inline-block", padding: "0.3rem 0.2rem" }}>{month}</a>
                </span>
              ))}
              {nextYearPage && (
                <>
                  {" · "}
                  <Link href={`/muhurta/${nextYearPage.slug}/`}>{nextYearPage.year} की पूरी सूची</Link>
                </>
              )}
            </p>
            <p style={{ margin: "0.3rem 0 0", fontSize: "0.75rem", color: "var(--muted)", textAlign: "center" }}>
              ★ = उत्तम दिन (उस दिन शुभ समय ज़्यादा हैं)। समय दिल्ली के हिसाब से हैं, आपके शहर में 5–20 मिनट का फ़र्क हो सकता है। सूची हर रात नए सिरे से बनती है
              (पिछली बार: {computedLabel})।
            </p>
          </div>
        )}

        <div className="mu-personal devanagari">
          <h2 style={{ fontSize: "1.15rem", margin: "0 0 0.4rem" }}>आपके लिए कौन-सी तारीख सबसे शुभ है?</h2>
          <p style={{ margin: "0 0 0.8rem", lineHeight: 1.7 }}>
            ऊपर की तारीखें सबके लिए एक जैसी हैं। पर हर व्यक्ति का जन्म-नक्षत्र अलग होता है, इसलिए जो दिन एक के लिए
            शुभ है, वही दूसरे के लिए नहीं भी हो सकता। अपनी जन्म-तिथि डालें: <strong>आपकी सबसे शुभ तारीख मुफ़्त</strong>{" "}
            दिखेगी। अगले 3 महीने की पूरी सूची, हर दिन का सही समय और कुंडली की जांच ₹51 में।
          </p>
          <Link href={`/tools/shubh-muhurta/?for=${def.purpose}`} className="btn btn-primary" style={{ display: "inline-block" }}>
            मेरी शुभ तारीख देखें — मुफ़्त →
          </Link>
        </div>

        {dates.length > 0 && !SEASONAL_CAUTION.has(def.purpose) && (
          <div className="tool-explainer devanagari" style={{ marginBottom: "1.5rem" }}>
            <h2 className="guide-h2" style={{ fontSize: "1.05rem" }}>ये तारीखें कैसे चुनी गईं, और कुछ दिन क्यों नहीं हैं</h2>
            <p>
              हर दिन का नक्षत्र (चंद्रमा किस तारे के पास है) और तिथि देखकर, इस काम के लिए पुरानी परम्परा में बताए नियमों
              से ये दिन चुने गए हैं। हर दिन का &quot;सबसे अच्छा समय&quot; उस दिन का अमृत, शुभ, लाभ या चर चौघड़िया है।
            </p>
            {kharmas.length > 0 && (
              <p>
                <strong>खरमास</strong> ({kharmas.map((k) => spanHi(k.from, k.to)).join(", और ")}) में {WORK_HI[def.purpose] ?? "नया काम शुरू करने"} जैसे
                नए काम शुरू नहीं किए जाते, इसलिए इन दिनों की कोई तारीख सूची में नहीं है। होलाष्टक और अधिक मास भी इसी कारण
                छोड़े गए हैं। कुछ कैलेंडर खरमास के दिन भी शुभ बताते हैं; अगर आपका परिवार खरमास नहीं मानता, तो अपने पंडित जी से
                पूछ लें।
              </p>
            )}
            <p>
              चतुर्थी, नवमी और चतुर्दशी (रिक्ता तिथियां), अष्टमी और अमावस्या भी हम छोड़ देते हैं। इसीलिए हमारी सूची कुछ
              दूसरी सूचियों से छोटी दिख सकती है।
            </p>
          </div>
        )}

        {dates.length === 0 ? (
          <p className="guide-p devanagari" style={{ textAlign: "center" }}>
            सूची अभी अस्थायी रूप से उपलब्ध नहीं है — कृपया कुछ देर बाद देखें, या{" "}
            <Link href="/tools/shubh-muhurta/">शुभ मुहूर्त टूल</Link> से अपनी तारीखें निकालें।
          </p>
        ) : (
          [...byMonth.entries()].map(([month, rows]) => (
            <div key={month} id={`m-${rows[0].date.slice(0, 7)}`} data-mu-group style={{ marginBottom: "1.8rem", scrollMarginTop: "1rem" }}>
              <h2 className="guide-h2 devanagari">{month} में {copy ? copy.hi : def.hiTitle.replace(/\s*\d{4}$/, "")}</h2>
              <div style={{ overflowX: "auto" }}>
                <table className="devanagari" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--gold)" }}>
                      <th style={{ textAlign: "left", padding: "0.45rem" }}>तारीख</th>
                      <th style={{ textAlign: "left", padding: "0.45rem" }}>सबसे अच्छा समय</th>
                      <th style={{ textAlign: "left", padding: "0.45rem" }}>नक्षत्र · तिथि</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((d) => (
                      <tr key={d.date} data-mu-date={d.date} style={{ borderBottom: "1px solid rgba(201,154,58,0.25)", verticalAlign: "top" }}>
                        <td style={{ padding: "0.45rem", whiteSpace: "nowrap" }}>
                          <strong>{fmtDay(d.date)}</strong>
                          {d.quality === "Excellent" && <span title="उत्तम" style={{ color: "var(--gold-bright)" }}> ★</span>}
                          <br />
                          <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{WEEKDAY_HI[d.weekday] ?? d.weekday}</span>
                        </td>
                        <td style={{ padding: "0.45rem" }}>
                          {d.auspicious_slots.length === 0 ? "—" : d.auspicious_slots.map((sl) => (
                            <div key={sl.start} style={{ whiteSpace: "nowrap" }}>
                              {timeRangeHi(sl.start, sl.end)}{" "}
                              <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>({choghadiyaHi(sl.choghadiya)})</span>
                            </div>
                          ))}
                        </td>
                        <td style={{ padding: "0.45rem", fontSize: "0.85rem" }}>
                          {nakshatraHi(d.nakshatra)} · {tithiHi(d.tithi, d.paksha)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}

        <EbookPromo price={EBOOK_PRICE} />

        <article className="guide-article" style={{ marginTop: "2rem" }}>
          <h2 className="guide-h2 devanagari">आम सवाल</h2>
          <div className="faq-list">
            {def.faqs.map((f, i) => (
              <details key={i} className="faq-item">
                <summary className="faq-q devanagari">
                  <span>{f.q}</span>
                  <span className="faq-chevron" aria-hidden="true">›</span>
                </summary>
                <div className="faq-a devanagari">{f.a}</div>
              </details>
            ))}
          </div>

          <h2 className="guide-h2 devanagari">इसी विषय के अन्य वर्ष</h2>
          <p className="guide-p devanagari" style={{ lineHeight: 2 }}>
            {MUHURTA_PAGES.filter((p) => p.purpose === def.purpose && p.slug !== def.slug).map((p, i) => (
              <span key={p.slug}>
                {i > 0 && " · "}
                <Link href={`/muhurta/${p.slug}/`}>{p.hiTitle}</Link>
              </span>
            ))}
          </p>

          <h2 className="guide-h2 devanagari">अन्य मुहूर्त</h2>
          <p className="guide-p devanagari" style={{ lineHeight: 2 }}>
            {MUHURTA_PAGES.filter((p) => p.purpose !== def.purpose).map((p, i) => (
              <span key={p.slug}>
                {i > 0 && " · "}
                <Link href={`/muhurta/${p.slug}/`}>{p.hiTitle}</Link>
              </span>
            ))}
          </p>
          <p className="guide-p devanagari" style={{ textAlign: "center", marginTop: "1rem" }}>
            आज का पंचांग व राहु काल: <Link href="/rahu-kaal/">राहु काल टूल</Link> ·{" "}
            <Link href="/tools/panchang/">पंचांग</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
