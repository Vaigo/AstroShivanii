import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { BAKE_DATE } from "@/lib/build-api";
import { MONTH_COPY, fetchMuhurtaDates, isOver, liveMonthPages, livePages, monthNameHi, monthPageHref } from "@/lib/muhurta-pages";

/** "2026-27", and from January "2027" */
const YEARS = [...new Set(livePages.map((p) => p.year))].map((y, i) => (i ? String(y).slice(2) : y)).join("-");

export const metadata: Metadata = {
  title: { absolute: `शुभ मुहूर्त ${YEARS} — गाड़ी, गृह प्रवेश, शादी, दुकान, ज़मीन | Shubh Muhurat` },
  description:
    `शुभ मुहूर्त ${YEARS}: गाड़ी या बाइक लेने, गृह प्रवेश, शादी, ज़मीन-मकान, दुकान खोलने और नामकरण के शुभ दिन, हर दिन का समय राहु काल हटाकर। Shubh Muhurat ${YEARS}, हर रात नई लिस्ट।`,
  alternates: { canonical: "/muhurta/" },
};

export default async function Page() {
  const thisYear = Number(BAKE_DATE.slice(0, 4));
  // the pages of this year that still have a date to show, and those of the years after it
  const left = await Promise.all(livePages.map(async (p) => p.year > thisYear || !isOver(p, await fetchMuhurtaDates(p.purpose, p.year))));
  const now = livePages.filter((p, i) => p.year === thisYear && left[i]);
  const later = livePages.filter((p) => p.year > thisYear);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Muhurat ${YEARS}`, nameHi: `मुहूर्त ${YEARS}` }]} />
        <h1 className="section-heading">शुभ मुहूर्त {YEARS}</h1>
        <p className="section-heading-hi devanagari">
          हर काम के लिए ग्रहों के असली कैलकुलेशन से जांचे हुए शुभ दिन — अंदाज़ा नहीं, कैलकुलेशन
        </p>

        <div className="tool-explainer" style={{ textAlign: "center", marginBottom: "2rem" }}>
          <p className="devanagari" style={{ fontWeight: 600, color: "var(--maroon)" }}>
            नीचे हर विषय की लिस्ट में नक्षत्र-तिथि से जांची तारीखें और हर दिन के शुभ चौघड़िया समय मिलेंगे।
          </p>
          <p>
            Every list is computed astronomically (Lahiri ayanamsa) and refreshed every night — never a
            hand-copied calendar.
          </p>
        </div>

        <h2 className="guide-h2 devanagari">महीने के हिसाब से देखें</h2>
        {Object.entries(MONTH_COPY).map(([purpose, copy]) => (
          <div key={purpose} className="devanagari">
            <h3 style={{ textAlign: "center", fontSize: "1.05rem" }}>{copy.heading}</h3>
            <p className="mu-months">
              {liveMonthPages.filter((p) => p.def.purpose === purpose).map((p) => <Link key={p.key} href={monthPageHref(p)}>{monthNameHi(p)}</Link>)}
            </p>
          </div>
        ))}

        {[
          { title: `${thisYear} के शुभ मुहूर्त`, pages: now },
          { title: `${thisYear + 1} के शुभ मुहूर्त`, pages: later },
        ].filter((g) => g.pages.length > 0).map((g) => (
          <div key={g.title} style={{ marginBottom: "2rem" }}>
            <h2 className="guide-h2 devanagari">{g.title}</h2>
            <div className="guide-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "1rem" }}>
              {g.pages.map((p) => (
                <Link key={p.slug} href={`/muhurta/${p.slug}/`} className="guide-card" style={{ padding: "1.1rem 1.2rem", flexDirection: "column", gap: "0.3rem" }}>
                  <strong className="devanagari">{p.hiTitle}</strong>
                  <span className="devanagari" style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{p.hiHook}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}

        <p className="guide-p devanagari" style={{ textAlign: "center", marginTop: "2rem" }}>
          अपनी कुंडली से जांची पर्सनल तारीखें: <Link href="/tools/shubh-muhurta/">शुभ मुहूर्त टूल</Link> · आज का
          समय: <Link href="/rahu-kaal/">राहु काल</Link>
        </p>
      </div>
    </section>
  );
}
