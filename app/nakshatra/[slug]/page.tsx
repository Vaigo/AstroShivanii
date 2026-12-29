import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import Divider from "@/components/Divider";
import Lang from "@/components/Lang";
import { NAKSHATRAS, GANA_HI, getNakshatra, padaNavamsa } from "@/lib/nakshatras";
import { CAREERS_HI } from "@/lib/nakshatras-hi";
import { fit, truncateDescription } from "@/lib/seo";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroshivanii.com";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return NAKSHATRAS.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const n = getNakshatra(slug);
  if (!n) return {};
  return {
    title: { absolute: fit(70, ...[" | Shivanii", ""].map((us) => `${n.name_hi} नक्षत्र: स्वामी ${n.lord_hi}, स्वभाव, नाम अक्षर — ${n.name} Nakshatra${us}`), `${n.name_hi} नक्षत्र: स्वामी, स्वभाव, नाम अक्षर — ${n.name} Nakshatra`) },
    description: truncateDescription(
      `${n.name_hi} नक्षत्र: स्वामी ${n.lord_hi}, देवता ${n.deity_hi}, गण ${GANA_HI[n.gana]}, नाम के अक्षर ${n.syllables.join(", ")}। स्वभाव, चार चरण और करियर। ${n.name} nakshatra in Hindi.`
    ),
    alternates: { canonical: `/nakshatra/${n.slug}/` },
  };
}

export default async function NakshatraPage({ params }: Props) {
  const { slug } = await params;
  const n = getNakshatra(slug);
  if (!n) notFound();

  const prev = NAKSHATRAS[(n.index + 26) % 27];
  const next = NAKSHATRAS[(n.index + 1) % 27];

  const faqs = [
    {
      q: `${n.name_hi} नक्षत्र का स्वामी ग्रह कौन है?`,
      a: `${n.name_hi} (${n.name}) का स्वामी ${n.lord_hi} (${n.lord}) है और देवता ${n.deity_hi} हैं। इसका विस्तार ${n.span_hi} तक है। ${n.lord_hi} की दशा-अंतर्दशा इस नक्षत्र के जातकों के जीवन में विशेष महत्व रखती है।`,
    },
    {
      q: `${n.name_hi} में जन्म हो तो नाम किस अक्षर से रखें?`,
      a: `${n.name_hi} के चार चरणों के नामाक्षर हैं: ${n.syllables.join(", ")}। परम्परा में जन्म-पाद के अक्षर से नाम रखा जाता है — आपका पाद आपकी जन्म-कुंडली से पता चलता है।`,
    },
    {
      q: `${n.name_hi} नक्षत्र किस राशि में आता है?`,
      a: `${n.name_hi} का विस्तार ${n.span_hi} है। गण: ${GANA_HI[n.gana]}, योनि: ${n.yoni_hi} — ये दोनों विवाह-मिलान (अष्टकूट) में प्रयुक्त होते हैं।`,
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
    headline: `${n.name} Nakshatra (${n.name_hi}) — complete guide`,
    description: `${n.name} nakshatra: lord ${n.lord}, deity ${n.deity}, personality, careers and remedies.`,
    inLanguage: "hi-IN",
    author: { "@type": "Person", name: "Shivanii", url: `${SITE_URL}/about/` },
    publisher: { "@type": "Organization", name: "Astrologer Shivanii", url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/nakshatra/${n.slug}/`,
  };

  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="container" style={{ maxWidth: "760px" }}>
        <Breadcrumbs
          crumbs={[
            { name: "Home", href: "/" },
            { name: "Nakshatras", nameHi: "27 नक्षत्र", href: "/nakshatra" },
            { name: n.name, nameHi: n.name_hi },
          ]}
        />

        <article className="guide-article">
          <header style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <p className="guide-card-meta"><Lang hi={`27 में से ${n.index + 1}`} en={`Nakshatra ${n.index + 1} of 27`} /></p>
            <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)", marginBottom: "0.25rem" }}>
              <span className="devanagari">{n.name_hi} नक्षत्र</span>
            </h1>
            <p style={{ color: "var(--maroon)", fontSize: "1.1rem" }}>{n.name} Nakshatra</p>
          </header>

          {/* Attribute table */}
          <div className="planes-wrap" style={{ marginBottom: "1.5rem" }}>
            <table className="planes-table">
              <tbody>
                <tr><td><strong>विस्तार / Span</strong></td><td>{n.span} <span className="devanagari">({n.span_hi})</span></td></tr>
                <tr><td><strong>स्वामी / Lord</strong></td><td>{n.lord} <span className="devanagari">({n.lord_hi})</span></td></tr>
                <tr><td><strong>देवता / Deity</strong></td><td>{n.deity} <span className="devanagari">({n.deity_hi})</span></td></tr>
                <tr><td><strong>प्रतीक / Symbol</strong></td><td>{n.symbol} <span className="devanagari">({n.symbol_hi})</span></td></tr>
                <tr><td><strong>गण / Gana</strong></td><td>{n.gana} <span className="devanagari">({GANA_HI[n.gana]})</span></td></tr>
                <tr><td><strong>योनि / Yoni</strong></td><td>{n.yoni} <span className="devanagari">({n.yoni_hi})</span></td></tr>
                <tr><td><strong>नामाक्षर / Name syllables</strong></td><td className="devanagari">{n.syllables.join(" · ")}</td></tr>
              </tbody>
            </table>
          </div>

          <h2 className="guide-h2"><Lang hi={`${n.name_hi} नक्षत्र का स्वभाव`} en="Nature & personality" /></h2>
          <p className="guide-p"><Lang hi={n.traits_hi} en={n.traits_en} /></p>

          <h2 className="guide-h2"><Lang hi="चार चरण (पाद) और नाम के अक्षर" en="The four padas" /></h2>
          <p className="guide-p">
            <Lang
              hi="हर नक्षत्र के चार चरण होते हैं और हर चरण अलग नवांश राशि में पड़ता है, इसलिए एक ही नक्षत्र के लोग भी अलग होते हैं। आपका चरण जन्म के समय चंद्रमा के सही अंश से निकलता है:"
              en="Each nakshatra spans four padas (quarters), and each pada falls in a different navamsa sign — colouring the same star four different ways. Your pada comes from your exact Moon degree:"
            />
          </p>
          <div className="planes-wrap" style={{ marginBottom: "1.25rem" }}>
            <table className="planes-table">
              <thead>
                <tr><th>चरण</th><th>नामाक्षर</th><th>नवांश राशि</th></tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4].map((p) => {
                  const nav = padaNavamsa(n.index, p);
                  return (
                    <tr key={p}>
                      <td><Lang hi={`चरण ${p}`} en={`Pada ${p}`} /></td>
                      <td className="devanagari">{n.syllables[p - 1]}</td>
                      <td>{nav.en} <span className="devanagari">({nav.hi})</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h2 className="guide-h2"><Lang hi="करियर" en="Career directions" /></h2>
          <ul className="guide-list">
            {n.careers.map((c, i) => <li key={c}><Lang hi={CAREERS_HI[n.slug][i]} en={c} /></li>)}
          </ul>

          <h2 className="guide-h2"><Lang hi="किस बात का ध्यान रखें" en="The honest caution" /></h2>
          <p className="guide-p">
            <Lang
              hi={<>{n.watch_out_hi} हर नक्षत्र का एक कमज़ोर पक्ष होता है और उसे साफ़ बताना हम ज़रूरी समझते हैं। कोई नक्षत्र &quot;बुरा&quot; नहीं होता।</>}
              en={<>{n.watch_out} Every nakshatra has a shadow; naming it plainly is how this site works. No star is &quot;bad&quot;, and no shadow is a sentence.</>}
            />
          </p>

          <h2 className="guide-h2"><Lang hi="कुंडली मिलान और उपाय" en="Matching & remedies" /></h2>
          <p className="guide-p">
            <Lang
              hi={(
                <>
                  कुंडली मिलान (अष्टकूट) में {n.name_hi} का <b>{GANA_HI[n.gana]} गण</b> और <b>{n.yoni_hi} योनि</b> साथी के नक्षत्र से मिलाए जाते हैं। सिर्फ़
                  गण या योनि न मिलने से रिश्ता नहीं टूटता, पूरी कुंडली देखी जाती है। इस नक्षत्र को मज़बूत करने का पुराना तरीका है इसके देवता{" "}
                  <b>{n.deity_hi}</b> की पूजा, और स्वामी <b>{n.lord_hi}</b> का मंत्र और दान। आपके लिए कौन-सा उपाय ठीक है, यह पूरी कुंडली देखकर ही तय होता है।
                </>
              )}
              en={(
                <>
                  In Ashtakoot matching, {n.name}&apos;s <b>{n.gana} gana</b> and <b>{n.yoni} yoni</b> are compared with the partner&apos;s
                  star — but gana or yoni mismatches alone never reject a match; the full picture decides. For strengthening this
                  nakshatra, the classical route is honouring its deity <span className="devanagari">{n.deity_hi}</span> and the mantra
                  and charity of its lord <b>{n.lord}</b> on the lord&apos;s weekday — personalised remedies belong in a full reading,
                  not a webpage.
                </>
              )}
            />
          </p>

          <AskShivanii
            hi={`${n.name_hi} आपका जन्म-नक्षत्र है? अपनी कुंडली की बात पूछें।`}
            en={`Is ${n.name} your birth star? Ask about your own chart.`}
            topic={`${n.name_hi} नक्षत्र`}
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

          {/* CTA */}
          <div className="guide-cta">
            <p style={{ fontFamily: "var(--font-devanagari)", color: "var(--gold)", marginBottom: "0.75rem" }}>
              {n.name_hi} आपका जन्म-नक्षत्र है? यह सिर्फ़ परिचय है — कुंडली पूरी कहानी कहती है।
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/tools/kundli" className="btn btn-ghost" style={{ color: "var(--gold-bright)", borderColor: "var(--gold)" }}>
                <Lang hi="अपना नक्षत्र मुफ़्त देखें" en="Check your nakshatra free" />
              </Link>
            </div>
          </div>

          <Divider symbol="✦" />

          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <Link href={`/nakshatra/${prev.slug}`} style={{ color: "var(--maroon)", fontWeight: 600, fontSize: "0.9rem" }}>
              ← <Lang hi={prev.name_hi} en={prev.name} />
            </Link>
            <Link href="/nakshatra" style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
              <Lang hi="सभी 27 नक्षत्र" en="All 27 nakshatras" />
            </Link>
            <Link href={`/nakshatra/${next.slug}`} style={{ color: "var(--maroon)", fontWeight: 600, fontSize: "0.9rem" }}>
              <Lang hi={next.name_hi} en={next.name} /> →
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
