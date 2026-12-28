import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import MuhurtaCity from "@/components/MuhurtaCity";
import { MuhurtaCalendar, MuhurtaCards, MuhurtaTable } from "@/components/MuhurtaList";
import MuhurtaPastHider from "@/components/MuhurtaPastHider";
import ShareOnWhatsApp from "@/components/ShareOnWhatsApp";
import { BAKE_DATE } from "@/lib/build-api";
import { MONTHS_HI, fmtHi, weekdayHi } from "@/lib/hi-date";
import {
  MONTH_COPY,
  PURPOSE_COPY,
  fetchMuhurtaYear,
  isOver,
  liveMonthPages,
  livePages,
  monthDescription,
  monthNameEn,
  monthNameHi,
  monthPageHref,
  monthPages,
  monthTitle,
  movedTo,
  nextYearPageOf,
  type MonthPage,
} from "@/lib/muhurta-pages";
import { daysHi, firstWindow, type FinderDate } from "@/lib/muhurta-days";
import { timeRangeHi } from "@/lib/panchang-words";

/**
 * One month of one work ("फ़रवरी 2027 में गाड़ी लेने का शुभ मुहूर्त"). The dates are the year page's own (one fetch per
 * build); this page adds what a person with one month in mind asks: the calendar, the weekend, why other days are
 * missing, and what comes after. Which months exist: `monthPages` in lib/muhurta-pages.ts.
 */
export function generateStaticParams() {
  return monthPages.map((p) => ({ slug: p.def.slug, month: p.slug }));
}

type Params = { params: Promise<{ slug: string; month: string }> };

async function pageOf({ params }: Params): Promise<MonthPage | undefined> {
  const { slug, month } = await params;
  return monthPages.find((p) => p.def.slug === slug && p.slug === month);
}

/** Where a finished month sends its visitors: the year's page, or the next year's once the year is over too. */
const yearPageOf = (p: MonthPage) => movedTo(p.def) ?? p.def;

async function datesOf(p: MonthPage): Promise<FinderDate[]> {
  return (await fetchMuhurtaYear(p.def.purpose, p.def.year)).dates.filter((d) => d.date.startsWith(p.key));
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const p = await pageOf(props);
  if (!p) return {};
  return {
    title: { absolute: monthTitle(p) },
    description: monthDescription(p, await datesOf(p)),
    alternates: { canonical: p.over ? `/muhurta/${yearPageOf(p).slug}/` : monthPageHref(p) },
  };
}

const CLOSED_HI: Record<string, string> = { kharmas: "खरमास", holashtak: "होलाष्टक", adhika: "अधिक मास", chaturmas: "चातुर्मास" };

/** "4 फ़रवरी (गुरुवार), सुबह 11:12 से दोपहर 12:36" */
function dayLine(d: FinderDate, purpose: string): string {
  const s = firstWindow(d, purpose);
  return `${daysHi([d])} (${weekdayHi(d.date)})${s ? `, ${timeRangeHi(s.start, s.end)}` : ""}`;
}

export default async function Page(props: Params) {
  const p = await pageOf(props);
  if (!p) notFound();
  if (p.over) {
    // the same way out as a finished year's page: see app/muhurta/[slug]/page.tsx
    const to = yearPageOf(p);
    return (
      <section className="section">
        <meta httpEquiv="refresh" content={`0;url=/muhurta/${to.slug}/`} />
        <div className="container" style={{ maxWidth: "860px", textAlign: "center" }}>
          <h1 className="section-heading">{to.hiTitle}</h1>
          <p className="guide-p devanagari">
            <Link href={`/muhurta/${to.slug}/`}>{to.year} की शुभ तारीखें यहां देखें →</Link>
          </p>
        </div>
      </section>
    );
  }

  const { def } = p;
  const { purpose } = def;
  const copy = MONTH_COPY[purpose];
  const month = monthNameHi(p);
  const inMonth = MONTHS_HI[p.month - 1];
  const year = await fetchMuhurtaYear(purpose, def.year);
  const dates = await datesOf(p);
  const unknown = dates.length === 0 && year.dates.length === 0 && !isOver(def, year.dates);
  const running = BAKE_DATE.startsWith(p.key) && !BAKE_DATE.endsWith("-01");
  const nextYear = nextYearPageOf(def);
  const after = [...year.dates.filter((d) => d.date.slice(0, 7) > p.key), ...(nextYear ? (await fetchMuhurtaYear(purpose, def.year + 1)).dates : [])].slice(0, 8);
  const closed = year.closed.filter((c) => c.from.slice(0, 7) <= p.key && p.key <= c.to.slice(0, 7));
  const href = monthPageHref(p);
  const monthEnd = new Date(Date.UTC(def.year, p.month, 0)).toISOString().slice(0, 10);
  const [prev, next] = [-1, 1].map((step) => liveMonthPages.find((x) => x.def.purpose === purpose && x.def.year * 12 + x.month === def.year * 12 + p.month + step));

  // the other works that have a good day in this month: their month page, or that month in their year's list
  const others = (await Promise.all(livePages.filter((x) => x.year === def.year && x.purpose !== purpose).map(async (x) => {
    const n = (await fetchMuhurtaYear(x.purpose, x.year)).dates.filter((d) => d.date.startsWith(p.key)).length;
    const own = liveMonthPages.find((m) => m.def === x && m.month === p.month);
    return { n, name: PURPOSE_COPY[x.purpose].hi, href: own ? monthPageHref(own) : `/muhurta/${x.slug}/#m-${p.key}` };
  }))).filter((o) => o.n > 0);

  const best = dates.filter((d) => d.quality === "Excellent");
  const weekend = dates.filter((d) => d.weekday === "Saturday" || d.weekday === "Sunday");
  const faqs = dates.length === 0 ? [] : [
    {
      q: `${month} में ${copy.work} का सबसे अच्छा दिन कौन-सा है?`,
      a: `${best.length > 0
        ? `${daysHi(best)} को शुभ समय सबसे ज़्यादा है, इसलिए लिस्ट में ${best.length > 1 ? "इन दिनों" : "इस दिन"} पर ★ लगा है।`
        : `इस महीने के शुभ दिन ${daysHi(dates)} हैं। किसी एक दिन पर ★ नहीं है, इसलिए जो दिन और समय आपको ठीक लगे, वह चुनें।`} आपके लिए सबसे अच्छा दिन आपके जन्म-नक्षत्र पर भी डिपेंड करता है: शुभ मुहूर्त टूल में जन्म-तिथि डालें, आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।`,
    },
    {
      q: `क्या ${month} में शनिवार या रविवार को शुभ मुहूर्त है?`,
      a: weekend.length > 0
        ? `हां: ${weekend.map((d) => dayLine(d, purpose)).join("; ")}।`
        : `नहीं, इस महीने शनिवार या रविवार को कोई शुभ दिन नहीं है। बाकी शुभ दिन ${daysHi(dates)} हैं।`,
    },
    ...(after.length > 0 ? [{
      q: `अगर ${inMonth} की शुभ तारीख निकल जाए तो अगली कब है?`,
      a: `अगली शुभ तारीखें: ${after.slice(0, 3).map((d) => `${fmtHi(d.date)} (${weekdayHi(d.date)})`).join(", ")}।`,
    }] : []),
    {
      q: "क्या इन समयों में राहु काल भी देखना है?",
      a: "नहीं। राहु काल, यमगंड और गुलिक का समय इस लिस्ट में पहले से हटा हुआ है। समय दिल्ली के हिसाब से हैं; इसी पेज पर अपना शहर चुनें तो आपके शहर का सही समय दिखेगा।",
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <section className="section">
      <MuhurtaPastHider />
      {faqs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />}
      <div className="container devanagari" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[
          { name: "Home", href: "/" },
          { name: "Muhurat", nameHi: "शुभ मुहूर्त", href: "/muhurta" },
          { name: def.hiTitle, href: `/muhurta/${def.slug}/` },
          { name: monthNameEn(p), nameHi: inMonth },
        ]} />
        <h1 className="section-heading">{month} में {copy.heading}</h1>
        <p className="mu-latin" lang="hi-Latn">{copy.latin} {monthNameEn(p)}</p>

        {unknown ? (
          <p className="guide-p" style={{ textAlign: "center" }}>
            लिस्ट अभी थोड़ी देर के लिए नहीं मिल रही है — कुछ देर बाद देखें, या{" "}
            <Link href="/tools/shubh-muhurta/">शुभ मुहूर्त टूल</Link> से अपनी तारीखें निकालें।
          </p>
        ) : dates.length === 0 ? (
          <p className="mu-over">
            <strong>{month} में {copy.work} की {running ? "अब कोई शुभ तारीख नहीं बची" : "कोई शुभ तारीख नहीं है"}।</strong>
            {after[0] && <> अगली शुभ तारीख <strong>{weekdayHi(after[0].date)}, {fmtHi(after[0].date)}</strong> है।</>}
          </p>
        ) : (
          <>
            <p className="section-heading-hi">
              {running ? "इस महीने अब" : "इस महीने"} {dates.length} शुभ दिन {running ? "बचे " : ""}हैं: <strong>{daysHi(dates)}</strong>
            </p>
            <MuhurtaCity purpose={purpose} from={`${p.key}-01`} to={monthEnd} closed={closed} month={{ year: def.year, month: p.month }}>
              <MuhurtaCalendar year={def.year} month={p.month} dates={dates} closed={closed} />
              <MuhurtaTable rows={dates} />
            </MuhurtaCity>
            <p className="mu-legend">
              <span className="mu-key-good">सुनहरा</span> = शुभ दिन · ★ = उस दिन शुभ समय ज़्यादा हैं
              {closed.length > 0 && <> · <span className="mu-key-closed">हल्का</span> = {closed.map((c) => CLOSED_HI[c.kind] ?? c.kind).join(", ")}</>}
            </p>
            <p className="mu-legend">राहु काल, यमगंड और गुलिक का समय पहले ही हटा दिया गया है।</p>
            <ShareOnWhatsApp
              heading={`${month} में ${copy.heading}`}
              dates={dates.map((d) => { const s = firstWindow(d, purpose); return { date: d.date, time: s ? timeRangeHi(s.start, s.end) : "" }; })}
              path={href}
            />
          </>
        )}

        <div className="mu-personal">
          <h2 style={{ fontSize: "1.15rem", margin: "0 0 0.4rem" }}>इनमें से आपके लिए कौन सी तारीख सबसे शुभ है?</h2>
          <p style={{ margin: "0 0 0.8rem", lineHeight: 1.7 }}>
            ये तारीखें सबके लिए एक जैसी हैं, पर हर व्यक्ति का जन्म-नक्षत्र अलग होता है। अपनी जन्म-तिथि डालें:{" "}
            <strong>आपकी सबसे शुभ तारीख मुफ़्त</strong> दिखेगी। अगले 3 महीने की पूरी लिस्ट, हर दिन का सही समय और कुंडली की जांच ₹51 में।
          </p>
          <Link href={`/tools/shubh-muhurta/?for=${purpose}`} className="btn btn-primary">मेरी शुभ तारीख देखें — मुफ़्त →</Link>
        </div>

        {after.length > 0 && (
          <>
            <h2 className="guide-h2" style={{ textAlign: "center", marginBottom: "0.75rem" }}>{inMonth} के बाद की शुभ तारीखें</h2>
            <MuhurtaCards dates={after} purpose={purpose} year={def.year} keep={4} />
          </>
        )}
        <p className="mu-months">
          {prev && <Link href={monthPageHref(prev)}>← {monthNameHi(prev)}</Link>}
          <Link href={`/muhurta/${def.slug}/`}>{def.year} की पूरी लिस्ट</Link>
          {next && <Link href={monthPageHref(next)}>{monthNameHi(next)} →</Link>}
        </p>

        {!unknown && (
          <div className="tool-explainer">
            <h2 className="guide-h2" style={{ fontSize: "1.05rem" }}>{inMonth} के बाकी दिन क्यों नहीं हैं?</h2>
            {closed.map((c) => (
              <p key={c.from}>
                <strong>{fmtHi(c.from)} से {fmtHi(c.to)} तक {CLOSED_HI[c.kind] ?? c.kind}</strong> है। इन दिनों {copy.work} जैसे शुभ काम नहीं किए
                जाते। कुछ परिवार इसे नहीं मानते; आपका परिवार न मानता हो तो अपने पंडित जी से पूछ लें।
              </p>
            ))}
            <p>
              बाकी दिनों में चंद्रमा इस काम के शुभ नक्षत्र में नहीं था, तिथि शुभ नहीं थी (चतुर्थी, अष्टमी, नवमी, चतुर्दशी और अमावस्या हम छोड़
              देते हैं), या अच्छा समय राहु काल में पड़ता था। इसीलिए हमारी लिस्ट कुछ दूसरी लिस्टों से छोटी दिख सकती है।
            </p>
          </div>
        )}

        <AskShivanii hindiOnly hi="तारीख के साथ कोई और बात भी पूछनी है?" topic={`${month} में ${copy.heading}`} />

        {faqs.length > 0 && (
          <>
            <h2 className="guide-h2" style={{ marginBottom: "0.75rem" }}>आम सवाल</h2>
            <div className="faq-list">
              {faqs.map((f) => (
                <details key={f.q} className="faq-item">
                  <summary className="faq-q"><span>{f.q}</span><span className="faq-chevron" aria-hidden="true">›</span></summary>
                  <div className="faq-a">{f.a}</div>
                </details>
              ))}
            </div>
          </>
        )}

        {others.length > 0 && (
          <>
            <h2 className="guide-h2">{month} में दूसरे कामों के मुहूर्त</h2>
            <ul className="mu-links">
              {others.map((o) => <li key={o.href}><Link href={o.href}>{o.name}</Link> <small>{o.n} दिन</small></li>)}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
