import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import ChoghadiyaLive from "@/components/ChoghadiyaLive";
import { bakedChoghadiya } from "@/lib/baked";
import { bestShubhPeriods, choghadiyaSentence, datedTail, fitDescription, periodLabel, sunriseVsDelhi } from "@/lib/daily-data";
import { fmtHi, weekdayHi } from "@/lib/hi-date";
import { SEO_CITIES, cityBySlug } from "@/lib/seo-cities";

export function generateStaticParams() {
  return SEO_CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const c = cityBySlug(city);
  if (!c) return {};
  // the build's answer (one fetch per build, shared with the page body) goes into the snippet, dated
  const baked = await bakedChoghadiya(c);
  let description = `Aaj ka choghadiya in ${c.en} (${c.hi}): day & night choghadiya table with the current period highlighted, plus Abhijit muhurta — computed from ${c.en}'s own sunrise and sunset, refreshed every day.`;
  if (baked) {
    const { date, data } = baked;
    // the best periods (Amrit first), not just the first by clock; no Abhijit on a Wednesday, when it is not observed
    const best = (n: number) => bestShubhPeriods(data, n).map(periodLabel).join(", ");
    const abhijit = weekdayHi(date) === "बुधवार" ? "" : `; अभिजीत ${data.abhijit.start}–${data.abhijit.end}`;
    description = fitDescription(
      `${fmtHi(date)}: ${c.hi} के शुभ चौघड़िया — ${best(3)}${abhijit}। Aaj ka choghadiya ${c.en}.`,
      `${fmtHi(date)}: ${c.hi} के शुभ चौघड़िया — ${best(2)}${abhijit}। Choghadiya today, ${c.en}.`,
      `${fmtHi(date)}: ${c.hi} के शुभ चौघड़िया — ${best(2)}। Aaj ka choghadiya ${c.en}.`,
    );
  }
  return {
    title: `${c.hi} का आज का चौघड़िया — Choghadiya Today in ${c.en}`,
    description,
    alternates: { canonical: `/choghadiya/${c.slug}/` },
  };
}

export default async function Page({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const c = cityBySlug(city);
  if (!c) notFound();

  // this city's day and Delhi's (cached per build process) are fetched together, so they share one wait
  const [baked, delhiToday] = await Promise.all([bakedChoghadiya(c), c.slug === "delhi" ? null : bakedChoghadiya(SEO_CITIES[0])]);
  // Delhi's day: the figures that make this city's page differ from its neighbours'
  const vsDelhi = baked && delhiToday ? ` ${sunriseVsDelhi(c.hi, baked.data, delhiToday.data)}` : "";

  const faqs = [
    // the day's answer in plain words, dated (this text is frozen at build; the widget below follows today)
    ...(baked
      ? [
          {
            q: `${c.hi} में आज कौन-से चौघड़िया शुभ हैं?`,
            a: `${choghadiyaSentence(c.hi, baked.date, baked.data)} ${datedTail(baked.date, "चौघड़िया")}`,
          },
        ]
      : []),
    {
      q: `${c.hi} का चौघड़िया दूसरे शहरों से अलग क्यों है?`,
      a: `चौघड़िया सूर्योदय-सूर्यास्त के 8-8 भाग हैं, और ${c.hi} (अक्षांश ${c.lat}°, देशांतर ${c.lon}°) का सूर्योदय दूसरे शहरों से अलग समय पर होता है।${vsDelhi} यहां दिया हर समय ${c.hi} के अपने कैलकुलेशन से है — किसी और शहर की टेबल यहां सही नहीं बैठेगी।`,
    },
    {
      q: "शुभ काम के लिए कौन-से चौघड़िया चुनें?",
      a: "अमृत, शुभ, लाभ और चर — ये चार शुभ माने जाते हैं। काल, रोग और उद्वेग में नए काम टालें। साथ में राहु काल भी देख लें — शुभ चौघड़िया और राहु काल एक साथ पड़ें तो राहु काल को पहले मानकर वह समय टालना ही परम्परा है।",
    },
    {
      q: "रात का चौघड़िया कब काम आता है?",
      a: "रात के काम — जैसे देर की यात्रा शुरू करना, रात की पूजा, या ऑनलाइन शुभ काम — के लिए रात का चौघड़िया देखा जाता है। यह सूर्यास्त से अगले सूर्योदय तक के 8 भाग हैं, टेबल ऊपर दी है।",
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div className="container" style={{ maxWidth: "860px" }}>
        <Breadcrumbs
          crumbs={[
            { name: "Home", href: "/" },
            { name: "Choghadiya", href: "/choghadiya" },
            { name: c.en },
          ]}
        />
        <h1 className="section-heading">{c.hi} का आज का चौघड़िया</h1>
        <p className="section-heading-hi devanagari">Choghadiya Today in {c.en} · दिन-रात के 16 भाग · अभिजीत मुहूर्त</p>

        <div className="tool-explainer" style={{ textAlign: "center", marginBottom: "2rem" }}>
          <p className="devanagari" style={{ fontWeight: 600, color: "var(--maroon)" }}>
            {c.hi} के आज के सूर्योदय-सूर्यास्त से ग्रहों के कैलकुलेशन — अभी चल रहा चौघड़िया highlighted है।
          </p>
        </div>

        {/* key: moving between city pages in the browser must not carry one city's fetched table to the next */}
        <ChoghadiyaLive key={c.slug} cityEn={c.en} cityHi={c.hi} lat={c.lat} lon={c.lon} tz={c.tz} initial={baked} />

        <article className="guide-article" style={{ marginTop: "2.5rem" }}>
          <h2 className="guide-h2 devanagari">आम सवाल</h2>
          <div className="faq-list">
            {faqs.map((f, i) => (
              <details key={i} className="faq-item">
                <summary className="faq-q devanagari">
                  <span>{f.q}</span>
                  <span className="faq-chevron" aria-hidden="true">›</span>
                </summary>
                <div className="faq-a devanagari">{f.a}</div>
              </details>
            ))}
          </div>

          <h2 className="guide-h2 devanagari">दूसरे शहर</h2>
          <p className="guide-p devanagari" style={{ lineHeight: 2 }}>
            {SEO_CITIES.filter((x) => x.slug !== c.slug).slice(0, 12).map((x, i) => (
              <span key={x.slug}>
                {i > 0 && " · "}
                <Link href={`/choghadiya/${x.slug}/`}>{x.hi}</Link>
              </span>
            ))}
            {" · "}
            <Link href="/choghadiya/">सभी शहर →</Link>
          </p>

          <p className="guide-p devanagari" style={{ textAlign: "center", marginTop: "1.5rem" }}>
            {c.hi} का राहु काल: <Link href={`/rahu-kaal/${c.slug}/`}>यहां देखें</Link> ·{" "}
            <Link href="/tools/panchang/">पूरा पंचांग</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
