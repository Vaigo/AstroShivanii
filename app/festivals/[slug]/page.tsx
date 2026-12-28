import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  FESTIVAL_PAGES,
  festivalPageBySlug,
  computeFestival,
  festivalDate,
} from "@/lib/festival-pages";
import { fmtHi, weekdayHi } from "@/lib/hi-date";

export function generateStaticParams() {
  return FESTIVAL_PAGES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const def = festivalPageBySlug(slug);
  if (!def) return {};
  const [now, next] = await Promise.all([festivalDate(def, 2026), festivalDate(def, 2027)]);
  const on = (d: string) => `${fmtHi(d)} (${weekdayHi(d)})`;
  return {
    title: `${def.hi} 2026 कब है — ${def.en} Date & Shubh Muhurat`,
    description: `${now ? `${def.hi} ${on(now)} को` : `${def.hi} 2026 की तारीख`}। पूजा का शुभ समय, विधि और महत्व।${next ? ` अगली बार ${on(next)} को।` : ""}`,
    alternates: { canonical: `/festivals/${def.slug}/` },
  };
}

const WEEKDAY_HI: Record<string, string> = {
  Sunday: "रविवार", Monday: "सोमवार", Tuesday: "मंगलवार", Wednesday: "बुधवार",
  Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार",
};
const CHOG_HI: Record<string, string> = {
  Amrit: "अमृत", Shubh: "शुभ", Labh: "लाभ", Char: "चर",
};

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const def = festivalPageBySlug(slug);
  if (!def) notFound();

  const c = await computeFestival(def);

  const faqs = [
    {
      q: `${def.hi} 2026 में कब है?`,
      a: c.date
        ? `${def.hi} 2026 में ${fmtHi(c.date)}${c.weekday ? ` (${WEEKDAY_HI[c.weekday] ?? c.weekday})` : ""} को है। यह तारीख ग्रहों के असली कैलकुलेशन (लाहिरी अयनांश, सूर्योदय-व्यापिनी तिथि परम्परा) से निकाली गई है — स्थानीय पंचांग से एक दिन का अंतर संभव है।`
        : `${def.hi} की सही तारीख इस समय लोड नहीं हो पाई — ऊपर का पेज अगले कैलकुलेशन पर अपने आप अपडेट हो जाएगा। हमारा पंचांग टूल भी देख सकते हैं।`,
    },
    {
      q: `${def.hi} पर पूजा का शुभ समय क्या रहेगा?`,
      a: c.shubhSlots.length
        ? `उस दिन के शुभ चौघड़िया (दिल्ली सूर्योदय से): ${c.shubhSlots.map((s) => `${CHOG_HI[s.name] ?? s.name} ${s.start}–${s.end}`).join(", ")}${c.abhijit ? `; अभिजीत मुहूर्त ${c.abhijit.start}–${c.abhijit.end}` : ""}। आपके शहर में कुछ मिनट का अंतर होगा — अपने शहर का सही चौघड़िया हमारे चौघड़िया टूल में देखें।`
        : "उस दिन के शुभ चौघड़िया हमारे चौघड़िया टूल में देखें — हर शहर के सूर्योदय से सही समय मिलेगा। साथ में राहु काल ज़रूर टालें।",
    },
    ...(c.next ? [{ q: `${def.hi} 2027 में कब है?`, a: `${def.hi} ${fmtHi(c.next)} (${weekdayHi(c.next)}) को है।` }] : []),
    {
      q: `${def.hi} का महत्व क्या है?`,
      a: def.intro,
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    ...(c.date
      ? [{
          "@context": "https://schema.org",
          "@type": "Event",
          name: `${def.en} (${def.hi})`,
          startDate: c.date,
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          eventStatus: "https://schema.org/EventScheduled",
          // Google's Event wants a Place with an address (a bare Country raised "missing address").
          // Country-level only: the festival is observed nationwide, so no street address is invented.
          location: {
            "@type": "Place",
            name: "India",
            address: { "@type": "PostalAddress", addressCountry: "IN" },
          },
          image: ["https://astroshivanii.com/og-image.png"],
          // organizer / performer / offers deliberately omitted: we don't organise these festivals,
          // there is no performer and nothing is sold, so adding them would be false markup.
          description: def.intro,
        }]
      : []),
  ];

  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "Festivals 2026", nameHi: "व्रत-त्योहार 2026", href: "/festivals-2026" }, { name: def.hi }]} />
        <h1 className="section-heading">{def.hi} 2026 — कब है, शुभ मुहूर्त</h1>
        <p className="section-heading-hi devanagari">{def.en} · तारीख ग्रहों के कैलकुलेशन से, अंदाज़े से नहीं</p>

        <div
          className="result-box devanagari"
          style={{ border: "1.5px solid var(--gold)", background: "rgba(201,154,58,0.07)", textAlign: "center", padding: "1.4rem 1rem", marginBottom: "1.6rem" }}
        >
          {c.date ? (
            <>
              <p style={{ fontSize: "1.7rem", fontWeight: 700, color: "var(--maroon)", margin: 0 }}>
                {fmtHi(c.date)}{c.weekday && `, ${WEEKDAY_HI[c.weekday] ?? c.weekday}`}
              </p>
              {c.shubhSlots.length > 0 && (
                <p style={{ fontSize: "0.9rem", color: "var(--ink-light)", margin: "0.6rem 0 0" }}>
                  शुभ चौघड़िया: {c.shubhSlots.map((s) => `${CHOG_HI[s.name] ?? s.name} ${s.start}–${s.end}`).join(" · ")}
                </p>
              )}
              {c.abhijit && (
                <p style={{ fontSize: "0.9rem", color: "var(--ink-light)", margin: "0.3rem 0 0" }}>
                  अभिजीत मुहूर्त: <strong>{c.abhijit.start}–{c.abhijit.end}</strong>
                </p>
              )}
              {c.next && (
                <p style={{ fontSize: "0.95rem", color: "var(--maroon)", margin: "0.6rem 0 0" }}>
                  अगली बार: <strong>{fmtHi(c.next)}, {weekdayHi(c.next)}</strong>
                </p>
              )}
              <p style={{ fontSize: "0.75rem", color: "var(--muted)", margin: "0.6rem 0 0" }}>
                समय दिल्ली सूर्योदय से — अपने शहर का सही समय <Link href="/choghadiya/">चौघड़िया टूल</Link> में देखें
              </p>
            </>
          ) : (
            <p data-missing style={{ fontSize: "1rem", color: "var(--muted)", margin: 0 }}>
              तारीख अभी नहीं मिल रही — <Link href="/festivals-2026/">पूरा त्योहार कैलेंडर</Link> देखें।
            </p>
          )}
        </div>

        <article className="guide-article">
          <h2 className="guide-h2 devanagari">महत्व</h2>
          <p className="guide-p devanagari">{def.intro}</p>

          <h2 className="guide-h2 devanagari">पूजा विधि — क्या किया जाता है</h2>
          <p className="guide-p devanagari">{def.vidhi}</p>

          <AskShivanii hindiOnly hi="पूजा के साथ घर-परिवार की कोई बात भी पूछनी है?" topic={`${def.hi} 2026`} />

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

          <h2 className="guide-h2 devanagari">2026 के दूसरे व्रत-त्योहार</h2>
          <p className="guide-p devanagari" style={{ lineHeight: 2 }}>
            {FESTIVAL_PAGES.filter((f) => f.slug !== def.slug).map((f, i) => (
              <span key={f.slug}>
                {i > 0 && " · "}
                <Link href={`/festivals/${f.slug}/`}>{f.hi}</Link>
              </span>
            ))}
          </p>
          <p className="guide-p devanagari" style={{ textAlign: "center", marginTop: "1rem" }}>
            पूरा कैलेंडर: <Link href="/festivals-2027/">व्रत-त्योहार 2027</Link>, <Link href="/festivals-2026/">2026</Link> · उस दिन का पंचांग:{" "}
            <Link href="/tools/panchang/">पंचांग टूल</Link> · राहु काल: <Link href="/rahu-kaal/">यहां देखें</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
