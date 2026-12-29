import Link from "next/link";
import type { ReactNode } from "react";
import { YEAR_LINKS } from "@/lib/year-links";

/** The pieces the pages of a year share: festivals, vrats, grahan, gochar. Server components, Hindi only. */

/** What, and when: two columns. */
export function PairTable({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <div className="planes-wrap">
      <table className="planes-table yr-pairs">
        <tbody>{rows.map(([a, b], i) => <tr key={i}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

/** A dated list with a heading over every column. `mark` = the row that comes next. */
export function DataTable({ heads, rows, mark }: { heads: string[]; rows: ReactNode[][]; mark?: number }) {
  return (
    <div className="planes-wrap">
      <table className="planes-table yr-table">
        <thead><tr>{heads.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i === mark ? "yr-next" : undefined}>{r.map((c, k) => <td key={k} data-head={heads[k]}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The answer the visitor came for, large, at the top. */
export function BigAnswer({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="result-box yr-answer">
      <p className="yr-big">{children}</p>
      {note && <p className="yr-under">{note}</p>}
    </div>
  );
}

/** Questions with their answers, and the same text for search engines. */
export function Faqs({ list }: { list: { q: string; a: string }[] }) {
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h2 className="guide-h2">आम सवाल</h2>
      <div className="faq-list" style={{ margin: "1rem 0 2rem" }}>
        {list.map((f) => (
          <details key={f.q} className="faq-item">
            <summary className="faq-q"><span>{f.q}</span><span className="faq-chevron" aria-hidden="true">›</span></summary>
            <div className="faq-a">{f.a}</div>
          </details>
        ))}
      </div>
    </>
  );
}

/** The other pages of the year. `here` = the page they stand on. */
export function YearLinks({ here, title = "2027 की और तारीखें" }: { here: string; title?: string }) {
  return (
    <>
      <h2 className="guide-h2">{title}</h2>
      <p className="mu-months">{YEAR_LINKS.filter((l) => l.href !== here).map((l) => <Link key={l.href} href={l.href}>{l.hi}</Link>)}</p>
    </>
  );
}

/** A list the build could not get. `data-missing` is what scripts/verify-baked.mjs looks for. */
export function Missing() {
  return <p data-missing style={{ textAlign: "center", color: "var(--muted)", padding: "1.5rem" }}>तारीखें अभी अपडेट हो रही हैं। तब तक <Link href="/tools/panchang/">आज का पंचांग</Link> देखें।</p>;
}

/** Sends the visitors of a finished year's page, and Google, on to the new one. In a static export permanentRedirect()
 *  writes nothing that works without JavaScript; React puts this tag in <head>. */
export function Moved({ href, title }: { href: string; title: string }) {
  return (
    <section className="section">
      <meta httpEquiv="refresh" content={`0;url=${href}`} />
      <div className="container" style={{ maxWidth: "860px", textAlign: "center" }}>
        <h1 className="section-heading">{title}</h1>
        <p className="guide-p devanagari"><Link href={href}>नई तारीखें यहां देखें →</Link></p>
      </div>
    </section>
  );
}
