import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import AskShivanii from "@/components/AskShivanii";
import EbookPromo from "@/components/EbookPromo";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import MuhurtaCity from "@/components/MuhurtaCity";
import { MuhurtaCards, MuhurtaTable, MuhurtaYear } from "@/components/MuhurtaList";
import MuhurtaPastHider from "@/components/MuhurtaPastHider";
import ShareOnWhatsApp from "@/components/ShareOnWhatsApp";
import {
  KHARMAS_PURPOSES,
  MUHURTA_PAGES,
  MONTHS_HI,
  muhurtaPageBySlug,
  muhurtaTitle,
  muhurtaDescription,
  isOver,
  livePages,
  movedTo,
  nextYearPageOf,
  PURPOSE_COPY,
  fetchMuhurtaDates,
  fetchMuhurtaYear,
  liveMonthPages,
  monthNameHi,
  monthPageHref,
} from "@/lib/muhurta-pages";
import { BAKE_DATE } from "@/lib/build-api";
import { addDaysIso, fmtHi, weekdayHi } from "@/lib/hi-date";
import { firstWindow, type FinderDate } from "@/lib/muhurta-days";
import { KHARMAS_SPANS, timeRangeHi } from "@/lib/panchang-words";
import { fit } from "@/lib/seo";

export function generateStaticParams() {
  return MUHURTA_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const asked = muhurtaPageBySlug(slug);
  if (!asked) return {};
  const def = movedTo(asked) ?? asked;
  // the dates are fetched once per build (cached in lib/muhurta-pages.ts), so the description can name the
  // months the list really covers instead of a generic English line
  const dates = await fetchMuhurtaDates(def.purpose, def.year);
  const next = isOver(def, dates) && nextYearPageOf(def) ? await fetchMuhurtaDates(def.purpose, def.year + 1) : [];
  return {
    title: { absolute: fit(70, `${muhurtaTitle(def)} | Shivanii`, muhurtaTitle(def)) },
    description: muhurtaDescription(def, dates, next),
    alternates: { canonical: `/muhurta/${def.slug}/` },
  };
}

function monthKey(date: string): string {
  const [y, m] = date.split("-").map(Number);
  return `${MONTHS_HI[m - 1]} ${y}`;
}

/** Purposes that skip Chaturmas too (backend _CHATURMAS_PURPOSES). */
const CHATURMAS_PURPOSES = new Set(["marriage", "griha_pravesh"]);
/** What the purpose is, in a few everyday words, for the "why some days are missing" note. */
const WORK_HI: Record<string, string> = {
  vehicle_purchase: "गाड़ी-बाइक लेने", property_purchase: "ज़मीन-मकान लेने", business: "नया काम शुरू करने",
  education: "पढ़ाई शुरू करने", marriage: "शादी-विवाह", griha_pravesh: "गृह प्रवेश",
};

/** "16 दिसंबर 2026 से 14 जनवरी 2027" */
function spanHi(from: string, to: string): string {
  return `${fmtHi(from)} से ${fmtHi(to)}`;
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const def = muhurtaPageBySlug(slug);
  if (!def) notFound();
  // A finished year's page sends its visitors, and Google, on to the new year's page. In a static export
  // permanentRedirect() writes nothing that works without JavaScript, so the page carries the refresh itself
  // (React puts the tag in <head>; Google takes an instant refresh for a permanent redirect).
  const moved = movedTo(def);
  if (moved) {
    return (
      <section className="section">
        <meta httpEquiv="refresh" content={`0;url=/muhurta/${moved.slug}/`} />
        <div className="container" style={{ maxWidth: "860px", textAlign: "center" }}>
          <h1 className="section-heading">{moved.hiTitle}</h1>
          <p className="guide-p devanagari">
            <Link href={`/muhurta/${moved.slug}/`}>{moved.year} की शुभ तारीखें यहां देखें →</Link>
          </p>
        </div>
      </section>
    );
  }

  const { dates, closed } = await fetchMuhurtaYear(def.purpose, def.year);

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
  // The "next shubh days" block runs on into next year (late in the year a 2026 page may have one date left).
  // The month tables below stay on this page's own year; once none of its dates is left they show the next
  // year's first two months instead, and the page says so.
  const nextYearPage = nextYearPageOf(def);
  const nextYear = nextYearPage ? await fetchMuhurtaYear(def.purpose, def.year + 1) : null;
  const nextYearDates = nextYear?.dates ?? [];
  const upcoming = [...dates, ...nextYearDates].slice(0, 10);
  const over = isOver(def, dates) && nextYearDates.length > 0;
  const byMonth = new Map<string, FinderDate[]>();
  for (const d of over ? nextYearDates : dates) {
    const k = monthKey(d.date);
    if (!byMonth.has(k) && over && byMonth.size === 2) break;
    if (!byMonth.has(k)) byMonth.set(k, []);
    byMonth.get(k)!.push(d);
  }
  const today = BAKE_DATE;
  const kharmas = KHARMAS_PURPOSES.has(def.purpose)
    ? KHARMAS_SPANS.filter((k) => k.to >= today && k.from.slice(0, 4) <= String(def.year + 1)).slice(0, 2)
    : [];
  const sameTopic = livePages.filter((p) => p.purpose === def.purpose && p.slug !== def.slug);
  const kharmasNow = kharmas.find((k) => k.from <= today && today <= k.to);
  const copy = PURPOSE_COPY[def.purpose];
  const months = liveMonthPages.filter((p) => p.def.purpose === def.purpose);
  const monthPage = (rows: FinderDate[]) => months.find((p) => rows[0].date.startsWith(p.key));
  // every month and its dates on one screen; late in the year, with a month or two left, the lists below are enough
  const wholeYear = !over && byMonth.size > 2;

  return (
    <section className="section">
      <MuhurtaPastHider />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div className="container" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Muhurat ${def.year}`, nameHi: "शुभ मुहूर्त", href: "/muhurta" }, { name: def.hiTitle }]} />
        <h1 className="section-heading">{def.hiTitle}</h1>
        <p className="section-heading-hi devanagari">{def.hiHook}</p>

        {over && (
          <p className="mu-over devanagari">
            <strong>{def.year} की शुभ तारीखें पूरी हो चुकी हैं।</strong>{" "}
            {kharmasNow && <>{spanHi(kharmasNow.from, kharmasNow.to)} तक खरमास है, और खरमास में {WORK_HI[def.purpose]} के लिए मुहूर्त नहीं निकाला जाता। </>}
            अगली शुभ तारीख <strong>{weekdayHi(nextYearDates[0].date)}, {fmtHi(nextYearDates[0].date)}</strong> है।
          </p>
        )}

        {upcoming.length > 0 && (
          <div className="devanagari" style={{ margin: "0 0 1.5rem" }}>
            <h2 className="guide-h2" style={{ textAlign: "center", marginBottom: "0.75rem" }}>अगली शुभ तारीखें</h2>
            {/* 10 are rendered; the page hider keeps the first 6 that are not in the past */}
            <MuhurtaCity purpose={def.purpose} from={upcoming[0].date} to={addDaysIso(upcoming[0].date, 59)} closed={[...closed, ...(nextYear?.closed ?? [])]}>
              <MuhurtaCards dates={upcoming} purpose={def.purpose} year={def.year} keep={6} />
            </MuhurtaCity>
            <p className="mu-note" style={{ textAlign: "center" }}>
              ★ = उत्तम दिन (उस दिन शुभ समय ज़्यादा हैं)। समय उस शहर के हैं जो ऊपर चुना है। लिस्ट हर रात नए सिरे से बनती है (पिछली बार: {computedLabel})।
            </p>
            <ShareOnWhatsApp
              heading={copy ? copy.hi : def.hiTitle}
              dates={upcoming.map((d) => { const w = firstWindow(d, def.purpose); return { date: d.date, time: w ? timeRangeHi(w.start, w.end) : "" }; })}
              path={`/muhurta/${def.slug}/`}
            />
            <p className="mu-months">
              {!wholeYear && months.map((p) => <Link key={p.key} href={monthPageHref(p)}>{monthNameHi(p)}</Link>)}
              {nextYearPage && <Link href={`/muhurta/${nextYearPage.slug}/`}>{nextYearPage.year} की पूरी लिस्ट</Link>}
            </p>
          </div>
        )}

        {wholeYear && (
          <div style={{ margin: "0 0 1.8rem" }}>
            <h2 className="guide-h2 devanagari" style={{ textAlign: "center" }}>{def.year} की सभी शुभ तारीखें, एक नज़र में</h2>
            <MuhurtaYear months={[...byMonth.entries()].map(([name, rows]) => ({
              name: name.split(" ")[0], dates: rows, href: monthPage(rows) ? monthPageHref(monthPage(rows)!) : `#m-${rows[0].date.slice(0, 7)}`,
            }))} />
          </div>
        )}

        <div className="mu-personal devanagari">
          <h2 style={{ fontSize: "1.15rem", margin: "0 0 0.4rem" }}>आपके लिए कौन सी तारीख सबसे शुभ है?</h2>
          <p style={{ margin: "0 0 0.8rem", lineHeight: 1.7 }}>
            ऊपर की तारीखें सबके लिए एक जैसी हैं। पर हर व्यक्ति का जन्म-नक्षत्र अलग होता है, इसलिए जो दिन एक के लिए
            शुभ है, वही दूसरे के लिए नहीं भी हो सकता। अपनी जन्म-तिथि डालें: <strong>आपकी सबसे शुभ तारीख मुफ़्त</strong>{" "}
            दिखेगी। अगले 3 महीने की पूरी लिस्ट, हर दिन का सही समय और कुंडली की जांच ₹51 में।
          </p>
          <Link href={`/tools/shubh-muhurta/?for=${def.purpose}`} className="btn btn-primary" style={{ display: "inline-block" }}>
            मेरी शुभ तारीख देखें — मुफ़्त →
          </Link>
        </div>

        {byMonth.size > 0 && (
          <div className="tool-explainer devanagari" style={{ marginBottom: "1.5rem" }}>
            <h2 className="guide-h2" style={{ fontSize: "1.05rem" }}>ये तारीखें कैसे चुनी गईं, और कुछ दिन क्यों नहीं हैं</h2>
            <p>
              हर दिन का नक्षत्र (चंद्रमा किस तारे के पास है) और तिथि देखकर, इस काम के लिए पुरानी परम्परा में बताए नियमों
              से ये दिन चुने गए हैं। हर दिन का शुभ समय उस दिन का अमृत, शुभ, लाभ या चर चौघड़िया है, जिसमें से राहु काल, यमगंड और
              गुलिक का समय हटा दिया गया है।
            </p>
            <p>
              नीचे की लिस्ट के समय दिल्ली के सूर्योदय से निकले हैं। दूसरे शहरों में फ़र्क होता है: पटना और कोलकाता में यही समय आधे से एक घंटा पहले आता है,
              मुंबई में आधे घंटे तक बाद में। ऊपर अपना शहर चुनकर सही समय देखें।
            </p>
            {kharmas.length > 0 && (
              <p>
                <strong>खरमास</strong> ({kharmas.map((k) => spanHi(k.from, k.to)).join(", और ")}) में {WORK_HI[def.purpose] ?? "नया काम शुरू करने"} जैसे
                शुभ काम नहीं किए जाते, इसलिए इन दिनों की कोई तारीख लिस्ट में नहीं है। होलाष्टक और अधिक मास भी इसी कारण
                छोड़े गए हैं।
                {!CHATURMAS_PURPOSES.has(def.purpose) &&
                  " कुछ कैलेंडर खरमास के दिन भी शुभ बताते हैं; अगर आपका परिवार खरमास नहीं मानता, तो अपने पंडित जी से पूछ लें।"}
              </p>
            )}
            {CHATURMAS_PURPOSES.has(def.purpose) && (
              <p>
                <strong>चातुर्मास</strong> (देवशयनी से देवउठनी एकादशी) में भी {WORK_HI[def.purpose]} नहीं किया जाता, इसलिए उन महीनों की
                तारीखें भी लिस्ट में नहीं हैं।
              </p>
            )}
            <p>
              चतुर्थी, नवमी और चतुर्दशी (रिक्ता तिथियां), अष्टमी और अमावस्या भी हम छोड़ देते हैं। इसीलिए हमारी लिस्ट कुछ
              दूसरी लिस्टों से छोटी दिख सकती है।
            </p>
          </div>
        )}

        {byMonth.size === 0 ? (
          <p data-missing className="guide-p devanagari" style={{ textAlign: "center" }}>
            लिस्ट अभी थोड़ी देर के लिए नहीं मिल रही है — कुछ देर बाद देखें, या{" "}
            <Link href="/tools/shubh-muhurta/">शुभ मुहूर्त टूल</Link> से अपनी तारीखें निकालें।
          </p>
        ) : (
          [...byMonth.entries()].map(([month, rows], i) => (
            <Fragment key={month}>
            <div id={`m-${rows[0].date.slice(0, 7)}`} data-mu-group style={{ marginBottom: "1.8rem", scrollMarginTop: "1rem" }}>
              <h2 className="guide-h2 devanagari">{month} में {copy ? copy.hi : def.hiTitle.replace(/\s*\d{4}$/, "")}</h2>
              <MuhurtaTable rows={rows} />
              {monthPage(rows) && (
                <p className="mu-more devanagari"><Link href={monthPageHref(monthPage(rows)!)}>{month} का कैलेंडर और अपने शहर का समय देखें&nbsp;→</Link></p>
              )}
            </div>
            {i === Math.min(1, byMonth.size - 1) && (
              <AskShivanii hindiOnly hi="तारीख के साथ कोई और बात भी पूछनी है?" topic={def.hiTitle} />
            )}
            </Fragment>
          ))
        )}
        {def.purpose === "marriage" && (
          <p className="mu-more devanagari">शादी तय होने में देर हो रही है? <Link href="/guides/vivah-me-deri/">विवाह में देरी के कारण और उपाय&nbsp;→</Link></p>
        )}
        {over && nextYearPage && (
          <p style={{ textAlign: "center", margin: "0 0 1.8rem" }}>
            <Link href={`/muhurta/${nextYearPage.slug}/`} className="btn btn-secondary devanagari">{nextYearPage.year} की सभी तारीखें देखें →</Link>
          </p>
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

          {sameTopic.length > 0 && (
            <>
              <h2 className="guide-h2 devanagari">इसी विषय के दूसरे साल</h2>
              <p className="guide-p devanagari" style={{ lineHeight: 2 }}>
                {sameTopic.map((p, i) => (
                  <span key={p.slug}>
                    {i > 0 && " · "}
                    <Link href={`/muhurta/${p.slug}/`}>{p.hiTitle}</Link>
                  </span>
                ))}
              </p>
            </>
          )}

          <h2 className="guide-h2 devanagari">दूसरे मुहूर्त</h2>
          <p className="guide-p devanagari" style={{ lineHeight: 2 }}>
            {livePages.filter((p) => p.purpose !== def.purpose).map((p, i) => (
              <span key={p.slug}>
                {i > 0 && " · "}
                <Link href={`/muhurta/${p.slug}/`}>{p.hiTitle}</Link>
              </span>
            ))}
          </p>
          <p className="guide-p devanagari" style={{ textAlign: "center", marginTop: "1rem" }}>
            आज का पंचांग और राहु काल: <Link href="/rahu-kaal/">राहु काल टूल</Link> ·{" "}
            <Link href="/tools/panchang/">पंचांग</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
