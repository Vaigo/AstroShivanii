import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import RahuKaalLive from "@/components/RahuKaalLive";
import { bakedRahuKaal } from "@/lib/baked";
import { datedTail, fitDescription, rahuKaalSentence, sunriseVsDelhi } from "@/lib/daily-data";
import { fmtHi } from "@/lib/hi-date";
import { SEO_CITIES, cityBySlug } from "@/lib/seo-cities";

export function generateStaticParams() {
  return SEO_CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const c = cityBySlug(city);
  if (!c) return {};
  // the build's answer (one fetch per build, shared with the page body) goes into the snippet, dated
  const day = (await bakedRahuKaal(c))?.days[0];
  const w = day?.data;
  const description = w
    ? fitDescription(
        `${fmtHi(day.date)}: ${c.hi} में राहु काल ${w.rahu_kaal.start}–${w.rahu_kaal.end}, गुलिक काल ${w.gulika_kaal.start}–${w.gulika_kaal.end}, यमगण्ड ${w.yamaganda.start}–${w.yamaganda.end}। Rahu Kaal today in ${c.en} + next 6 days.`,
        `${fmtHi(day.date)}: ${c.hi} में राहु काल ${w.rahu_kaal.start}–${w.rahu_kaal.end} (गुलिक ${w.gulika_kaal.start}–${w.gulika_kaal.end}, यमगण्ड ${w.yamaganda.start}–${w.yamaganda.end}) · Rahu Kaal today in ${c.en}.`,
        `${fmtHi(day.date)}: ${c.hi} में राहु काल ${w.rahu_kaal.start}–${w.rahu_kaal.end}। Rahu Kaal today in ${c.en} with Gulika Kaal and Yamaganda.`,
      )
    : `Rahu Kaal today in ${c.en} (${c.hi}): exact timings with Gulika Kaal and Yamaganda, computed astronomically from ${c.en}'s own sunrise — today plus the next 6 days, refreshed every day.`;
  return {
    title: `${c.hi} में आज का राहु काल — Rahu Kaal Today in ${c.en}`,
    description,
    alternates: { canonical: `/rahu-kaal/${c.slug}/` },
  };
}

export default async function Page({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const c = cityBySlug(city);
  if (!c) notFound();

  // this city's day and Delhi's (cached per build process) are fetched together, so they share one wait
  const [baked, delhiBaked] = await Promise.all([bakedRahuKaal(c), c.slug === "delhi" ? null : bakedRahuKaal(SEO_CITIES[0])]);
  const day = baked?.days[0];
  // Delhi's day: the figures that make this city's page differ from its neighbours'
  const delhiToday = delhiBaked?.days[0]?.data ?? null;
  const vsDelhi = day?.data && delhiToday ? ` ${sunriseVsDelhi(c.hi, day.data, delhiToday)}` : "";

  // Delhi is the reference city every other page compares with, so "why is Delhi's Rahu Kaal different
  // from Delhi" made no sense (and went into the FAQPage markup too).
  const faqs = [
    // the day's answer in plain words, dated (this text is frozen at build; the widget below follows today)
    ...(day?.data
      ? [
          {
            q: `${c.hi} में आज राहु काल कब है?`,
            a: `${rahuKaalSentence(c.hi, { ...day, data: day.data })} ${datedTail(day.date, "राहु काल")}`,
          },
        ]
      : []),
    c.slug === "delhi"
      ? {
          q: "दिल्ली का राहु काल कैसे निकाला जाता है?",
          a: `राहु काल सूर्योदय-सूर्यास्त पर आधारित है — दिन का 1/8 भाग। यहां दिया समय दिल्ली (अक्षांश ${c.lat}°, देशांतर ${c.lon}°) के अपने सूर्योदय से निकाला गया है; दूसरे शहरों में सूर्योदय अलग होने से राहु काल कुछ मिनट से लेकर लगभग एक घंटे तक आगे-पीछे रहता है।`,
        }
      : {
          q: `${c.hi} का राहु काल दिल्ली से अलग क्यों है?`,
          a: `राहु काल सूर्योदय-सूर्यास्त पर आधारित है — दिन का 1/8 भाग। ${c.hi} का सूर्योदय (अक्षांश ${c.lat}°, देशांतर ${c.lon}°) दिल्ली से अलग समय पर होता है, इसलिए राहु काल भी कुछ मिनट से लेकर लगभग एक घंटे तक आगे-पीछे रहता है।${vsDelhi} यहां दिया समय ${c.hi} के अपने कैलकुलेशन से है।`,
        },
    {
      q: "राहु काल में क्या टालना चाहिए?",
      a: "परम्परा के अनुसार नया काम शुरू करना, यात्रा शुरू करना, बड़ी खरीदारी, लेन-देन और शुभ संस्कार राहु काल में टाले जाते हैं। पहले से चल रहे काम जारी रख सकते हैं। पूजा-उपासना (ख़ासकर राहु शांति) इस समय में की जा सकती है।",
    },
    {
      q: "क्या यह समय हर पंचांग में एक जैसा होगा?",
      a: `हां — राहु काल का कैलकुलेशन सीधा है (दिन का 1/8 वां वार-क्रम से), इसलिए जो भी पंचांग ${c.hi} के सही सूर्योदय से कैलकुलेट करे, समय यही आएगा। एक-दो मिनट का अंतर सूर्योदय की परिभाषा से आ सकता है।`,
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
            { name: "Rahu Kaal", href: "/rahu-kaal" },
            { name: c.en },
          ]}
        />
        <h1 className="section-heading">{c.hi} में आज का राहु काल</h1>
        <p className="section-heading-hi devanagari">Rahu Kaal Today in {c.en} · गुलिक काल · यमगण्ड — रोज़ अपडेट</p>

        <div className="tool-explainer" style={{ textAlign: "center", marginBottom: "2rem" }}>
          <p className="devanagari" style={{ fontWeight: 600, color: "var(--maroon)" }}>
            {c.hi} के आज के सूर्योदय-सूर्यास्त के असली कैलकुलेशन से — अंदाज़ा नहीं, सही समय।
          </p>
          {/* one string, not "text {expr} text": the build rendered that as "Delhi<!-- -->is" with the space lost */}
          <p>
            {`Rahu Kaal in ${c.en} is computed from the city's own sunrise and sunset for each date — the table below is refreshed every day and includes the next 6 days for planning.`}
          </p>
        </div>

        {/* key: moving between city pages in the browser must not carry one city's fetched rows to the next */}
        <RahuKaalLive key={c.slug} cityEn={c.en} cityHi={c.hi} lat={c.lat} lon={c.lon} tz={c.tz} initial={baked} />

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
            {SEO_CITIES.filter((x) => x.slug !== c.slug).map((x, i) => (
              <span key={x.slug}>
                {i > 0 && " · "}
                <Link href={`/rahu-kaal/${x.slug}/`}>{x.hi}</Link>
              </span>
            ))}
            {" · "}
            <Link href="/rahu-kaal/">सभी शहर →</Link>
          </p>

          <p className="guide-p devanagari" style={{ textAlign: "center", marginTop: "1.5rem" }}>
            {c.hi} का चौघड़िया: <Link href={`/choghadiya/${c.slug}/`}>यहां देखें</Link> · <Link href="/tools/panchang/">आज का पंचांग</Link> · अपनी कुंडली से शुभ दिन:{" "}
            <Link href="/tools/shubh-muhurta/">शुभ मुहूर्त टूल</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
