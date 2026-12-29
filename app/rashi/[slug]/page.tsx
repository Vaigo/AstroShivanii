import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import Divider from "@/components/Divider";
import Lang from "@/components/Lang";
import { RASHIS, getRashi } from "@/lib/rashis";
import { RASHI_HINDI, spanHi } from "@/lib/rashis-hi";
import { fit, truncateDescription } from "@/lib/seo";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroshivanii.com";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return RASHIS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = getRashi(slug);
  if (!r) return {};
  const roman = r.slug[0].toUpperCase() + r.slug.slice(1);
  return {
    title: { absolute: fit(70, ...[" | Shivanii", ""].map((us) => `${r.name_hi} राशि: स्वामी ${r.lord_hi}, स्वभाव, करियर — ${roman} (${r.name}) Rashi${us}`)) },
    description: truncateDescription(
      `${r.name_hi} राशि का स्वामी ${r.lord_hi}, तत्व ${r.element_hi}। स्वभाव, करियर, प्रेम, नक्षत्र, शुभ दिन और रंग। ${roman} rashi lord ${r.lord}, ${r.element} element.`
    ),
    alternates: { canonical: `/rashi/${r.slug}/` },
  };
}

export default async function RashiPage({ params }: Props) {
  const { slug } = await params;
  const r = getRashi(slug);
  if (!r) notFound();

  const prev = RASHIS[(r.index + 11) % 12];
  const next = RASHIS[(r.index + 1) % 12];
  const h = RASHI_HINDI[r.slug];

  const faqs = [
    {
      q: `${r.name_hi} राशि का स्वामी कौन है?`,
      a: `${r.name_hi} (${r.name}) का स्वामी ${r.lord} (${r.lord_hi}) है। तत्व: ${r.element_hi}, स्वभाव: ${r.quality_hi}। ${r.lord} की दशा और गोचर इस राशि के जातकों के लिए बहुत ज़रूरी होते हैं।`,
    },
    {
      q: `${r.name_hi} राशि में कौन-कौन से नक्षत्र आते हैं?`,
      a: `${r.name_hi} में ये नक्षत्र आते हैं: ${r.nakshatra_spans.map(spanHi).join("; ")}। आपका सही नक्षत्र आपके चंद्रमा के अंश से तय होता है।`,
    },
    {
      q: `${r.name_hi} राशि का शुभ दिन और रंग क्या है?`,
      a: `परम्परा में ${r.name_hi} के लिए ${h.day} शुभ दिन और ${h.colors.join(", ")} शुभ रंग माने जाते हैं — ये स्वामी ${r.lord_hi} से जुड़े हैं। स्मरण रहे: पर्सनल शुभ-अशुभ आपकी पूरी कुंडली से तय होता है, सिर्फ़ राशि से नहीं।`,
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

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${r.name_hi} राशि (${r.name} moon sign) — complete guide`,
    description: `${r.name} rashi: lord ${r.lord}, personality, career, love and health.`,
    inLanguage: "hi-IN",
    author: { "@type": "Person", name: "Shivanii", url: `${SITE_URL}/about/` },
    publisher: { "@type": "Organization", name: "Astrologer Shivanii", url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/rashi/${r.slug}/`,
  };

  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="container" style={{ maxWidth: "760px" }}>
        <Breadcrumbs
          crumbs={[
            { name: "Home", href: "/" },
            { name: "Rashis", nameHi: "12 राशियां", href: "/rashi" },
            { name: r.name, nameHi: r.name_hi },
          ]}
        />

        <article className="guide-article">
          <header style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <p className="guide-card-meta"><Lang hi={`12 में से ${r.index + 1} · ${r.symbol_hi}`} en={`Rashi ${r.index + 1} of 12 · ${r.symbol}`} /></p>
            <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)", marginBottom: "0.25rem" }}>
              <span className="devanagari">{r.name_hi} राशि</span>
            </h1>
            <p style={{ color: "var(--maroon)", fontSize: "1.1rem" }}>{r.name} — Moon Sign</p>
          </header>

          <div className="planes-wrap" style={{ marginBottom: "1.5rem" }}>
            <table className="planes-table">
              <tbody>
                <tr><td><strong>स्वामी / Lord</strong></td><td>{r.lord} <span className="devanagari">({r.lord_hi})</span></td></tr>
                <tr><td><strong>तत्व / Element</strong></td><td>{r.element} <span className="devanagari">({r.element_hi})</span></td></tr>
                <tr><td><strong>स्वभाव / Quality</strong></td><td>{r.quality} <span className="devanagari">({r.quality_hi})</span></td></tr>
                <tr><td><strong>प्रतीक / Symbol</strong></td><td>{r.symbol} <span className="devanagari">({r.symbol_hi})</span></td></tr>
                <tr><td><strong>शरीर-अंग / Body part</strong></td><td>{r.body_part} <span className="devanagari">({h.body})</span></td></tr>
                <tr><td><strong>शुभ दिन / रंग</strong></td><td><Lang hi={`${h.day} · ${h.colors.join(", ")}`} en={`${r.lucky_day} · ${r.lucky_colors.join(", ")}`} /></td></tr>
              </tbody>
            </table>
          </div>

          <h2 className="guide-h2"><Lang hi={`${r.name_hi} राशि का स्वभाव`} en="Nature & mind" /></h2>
          <p className="guide-p"><Lang hi={r.traits_hi} en={r.traits_en} /></p>

          <h2 className="guide-h2"><Lang hi={`${r.name_hi} राशि के नक्षत्र`} en={`Nakshatras in ${r.name}`} /></h2>
          <p className="guide-p">
            <Lang
              hi={<>राशि से मोटी बात पता चलती है, <Link href="/nakshatra">नक्षत्र</Link> से बारीक। {r.name_hi} में ये नक्षत्र आते हैं:</>}
              en={<>Your rashi tells the chapter; your <Link href="/nakshatra">nakshatra</Link> tells the page. {r.name} contains:</>}
            />
          </p>
          <ul className="guide-list">
            {r.nakshatra_spans.map((s) => <li key={s}><Lang hi={spanHi(s)} en={s} /></li>)}
          </ul>

          <h2 className="guide-h2"><Lang hi="करियर" en="Career" /></h2>
          <p className="guide-p"><Lang hi={h.career} en={r.career} /></p>

          <h2 className="guide-h2"><Lang hi="प्रेम और रिश्ते" en="Love & relationships" /></h2>
          <p className="guide-p"><Lang hi={h.love} en={r.love} /></p>

          <Lang
            hi={<p className="guide-p">ये राशि की सामान्य बातें हैं। आपकी कुंडली में राशि-स्वामी {r.lord_hi} कहां बैठा है, उससे तस्वीर काफ़ी बदल जाती है।</p>}
            en={(
              <>
                <h2 className="guide-h2">Health tendencies</h2>
                <p className="guide-p">
                  {r.health} These are tendencies, not diagnoses — and a well-placed lord in your
                  personal chart changes the picture entirely.
                </p>
              </>
            )}
          />

          <AskShivanii
            hi={`${r.name_hi} राशि है और अपनी कुंडली की बात पूछनी है?`}
            en={`Is ${r.name} your Moon sign? Ask about your own chart.`}
            topic={`${r.name_hi} राशि`}
          />

          <h2 className="guide-h2"><Lang hi="आम सवाल" en="Common questions" /></h2>
          <div className="faq-list" style={{ marginBottom: "2rem" }}>
            {faqs.map((f, i) => (
              <details key={i} className="faq-item">
                <summary className="faq-q">
                  <span className="devanagari">{f.q}</span>
                  <span className="faq-chevron" aria-hidden="true">›</span>
                </summary>
                <div className="faq-a devanagari">{f.a}</div>
              </details>
            ))}
          </div>

          <div className="guide-cta">
            <p style={{ fontFamily: "var(--font-devanagari)", color: "var(--gold)", marginBottom: "0.75rem" }}>
              {r.name_hi} आपकी चंद्र राशि है? आज का हाल राशिफल में, जीवन का हाल कुंडली में।
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/tools/rashifal" className="btn btn-ghost" style={{ color: "var(--gold-bright)", borderColor: "var(--gold)" }}>
                आज का {r.name_hi} राशिफल
              </Link>
              <Link href={`/rashifal-2027/${r.slug}`} className="btn btn-ghost" style={{ color: "var(--gold-bright)", borderColor: "var(--gold)" }}>
                {r.name_hi} राशिफल 2027 — ₹28
              </Link>
            </div>
          </div>

          <Divider symbol="✦" />

          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <Link href={`/rashi/${prev.slug}`} style={{ color: "var(--maroon)", fontWeight: 600, fontSize: "0.9rem" }}>
              ← <Lang hi={prev.name_hi} en={prev.name} />
            </Link>
            <Link href="/rashi" style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
              <Lang hi="सभी 12 राशियां" en="All 12 rashis" />
            </Link>
            <Link href={`/rashi/${next.slug}`} style={{ color: "var(--maroon)", fontWeight: 600, fontSize: "0.9rem" }}>
              <Lang hi={next.name_hi} en={next.name} /> →
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
