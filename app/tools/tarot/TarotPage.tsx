import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import RelatedLinks from "@/components/RelatedLinks";
import TarotCards from "@/components/TarotCards";
import ToolFaq from "@/components/ToolFaq";
import type { FaqItem } from "@/lib/faq";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import TarotTool, { type TarotKind } from "./TarotTool";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroshivanii.com";

/** One of the three tarot pages: the tool, what the cards mean, and its questions. */
export default function TarotPage({ kind, path, name, nameHi, description, faqs }: {
  kind: TarotKind; path: string; name: string; nameHi: string; description: string; faqs: FaqItem[];
}) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name,
      description,
      url: `${SITE_URL}${path}`,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      provider: { "@type": "Person", name: "Shivanii", url: `${SITE_URL}/about/` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q.hi, acceptedAnswer: { "@type": "Answer", text: f.a.hi } })),
    },
  ];
  return (
    <>
      {jsonLd.map((x) => <script key={x["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(x) }} />)}
      <div className="container" style={{ maxWidth: "860px", paddingTop: "1rem" }}>
        <Breadcrumbs crumbs={[
          { name: "Home", nameHi: "होम", href: "/" },
          { name: "Free Tools", nameHi: "फ्री टूल्स", href: "/tools" },
          ...(kind === "three" ? [] : [{ name: "Tarot Reading", nameHi: "टैरो कार्ड रीडिंग", href: "/tools/tarot/" }]),
          { name, nameHi },
        ]} />
      </div>
      {/* keyed: going from one kind to another starts an empty tool */}
      <TarotTool key={kind} kind={kind} />
      <div className="container" style={{ maxWidth: "760px", margin: "-2rem auto 0", padding: "0 1rem 2.5rem", textAlign: "center" }}>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
          <RelatedLinks links={[{ href: "/tools/turant-uttar", en: "Turant Uttar — Instant Answer", hi: "तुरंत उत्तर" }, { href: "/readings/ask-one-question", en: "Ask Shivanii Directly", hi: "शिवानी जी से सीधे पूछें" }]} />
        </p>
      </div>
      <div className="container" style={{ maxWidth: "860px", paddingBottom: "2.5rem" }}>
        <EbookPromo price={EBOOK_PRICE} />
        <article className="guide-article">
          <TarotCards answers={kind === "yes-no"} />
          <ToolFaq faqs={faqs} />
        </article>
      </div>
    </>
  );
}
