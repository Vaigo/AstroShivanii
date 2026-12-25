/** The questions under an e-book page, with their FAQPage JSON-LD. */
export default function EbookFaq({ faqs }: { faqs: { q: string; a: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h2 className="guide-h2">आम सवाल</h2>
      <div className="faq-list">
        {faqs.map((f) => (
          <details key={f.q} className="faq-item">
            <summary className="faq-q devanagari"><span>{f.q}</span><span className="faq-chevron" aria-hidden="true">›</span></summary>
            <div className="faq-a devanagari">{f.a}</div>
          </details>
        ))}
      </div>
    </>
  );
}
