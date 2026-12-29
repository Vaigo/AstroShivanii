import type { Metadata } from "next";
import Link from "next/link";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import { Moved, YearLinks } from "@/components/YearPage";
import type { FestivalItem } from "@/lib/api/types";
import { BAKE_DATE } from "@/lib/build-api";
import { NEW_YEAR, festivalYear, livePages } from "@/lib/festival-pages";
import { MONTHS_HI, fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { liveVratPages } from "@/lib/vrat-pages";

/** A whole year of fasts and festivals: /festivals-2026 and /festivals-2027. The dates come from the API at build
 *  time, once for the year (lib/festival-pages.ts), and nothing on the page is typed by hand. */

/** The weekday fasts (every Monday, every Saturday ...) would flood a yearly calendar: only days of a tithi are listed. */
const WEEKLY = /^(Somvar|Mangalvar|Budhvar|Guruvar|Shukravar|Shanivar|Ravivar)/i;

async function daysOf(year: number): Promise<FestivalItem[]> {
  return (await festivalYear(year)).filter((f) => !WEEKLY.test(f.name)).sort((a, b) => a.date.localeCompare(b.date));
}

/** "Krishna Ekadashi (एकादशी)" -> "Krishna Ekadashi" */
const latin = (name: string) => name.replace(/\s*\([\u0900-\u097F\s]+\)/, "");

/** A finished year's calendar sends its visitors on to the new one, like the festival pages. */
const isPast = (year: number) => year < Number(BAKE_DATE.slice(0, 4)) && year < NEW_YEAR;

export async function festivalCalendarMetadata(asked: number): Promise<Metadata> {
  const year = isPast(asked) ? asked + 1 : asked;
  const days = await daysOf(year), on = (start: string) => days.find((f) => f.name.startsWith(start))?.date;
  const some = ([["होली", on("Holi (")], ["चैत्र नवरात्रि", on("Chaitra Navratri")], ["दिवाली", on("Diwali")]] as const)
    .flatMap(([name, d]) => (d ? [`${name} ${fmtHiShort(d)}`] : []));
  return {
    title: { absolute: `व्रत त्योहार ${year}: हिंदू कैलेंडर, सभी तारीखें | Hindu Calendar ${year}` },
    description: `${some.length ? `${year} में ${some.join(", ")}। ` : ""}पूरे साल की एकादशी, पूर्णिमा, अमावस्या और सभी त्योहार, तारीख और दिन के साथ। Hindu calendar ${year}.`,
    alternates: { canonical: `/festivals-${year}/` },
  };
}

function questions(year: number, days: FestivalItem[]) {
  const on = (start: string) => days.find((f) => f.name.startsWith(start))?.date;
  const full = (d: string) => `${fmtHi(d)} (${weekdayHi(d)})`;
  const list: { q: string; a: string }[] = [];
  const [dahan, holi, dhan, diwali, shiv, chaitra, sharad] = ["Holika Dahan", "Holi (", "Dhanteras", "Diwali", "Maha Shivaratri", "Chaitra Navratri", "Sharadiya Navratri"].map(on);
  if (dahan && holi) list.push({ q: `होली ${year} कब है?`, a: `होलिका दहन ${full(dahan)} को है और रंगों की होली ${full(holi)} को।` });
  if (dhan && diwali) list.push({ q: `दिवाली ${year} कब है?`, a: `दिवाली (लक्ष्मी पूजा) ${full(diwali)} को है। धनतेरस ${full(dhan)} को है।` });
  if (shiv && chaitra && sharad) list.push({ q: `${year} में महाशिवरात्रि और नवरात्रि कब हैं?`, a: `महाशिवरात्रि ${full(shiv)} को है। चैत्र नवरात्रि ${full(chaitra)} से और शारदीय नवरात्रि ${full(sharad)} से शुरू होती है।` });
  const fasts = [...new Set(days.filter((f) => /Ekadashi/.test(f.name)).map((f) => f.date))];
  if (fasts.length) list.push({ q: `${year} में एकादशी कब-कब है?`, a: `${fasts.map(fmtHiShort).join(", ")}।` });
  list.push(
    { q: "ये तारीखें कितनी सही हैं?", a: "सभी तारीखें दिल्ली के लिए, सूर्य और चंद्रमा की असली स्थिति से (लाहिरी अयनांश) निकाली गई हैं। जगह या परंपरा बदलने से किसी-किसी व्रत में एक दिन का अंतर आ सकता है।" },
    { q: "पूजा या व्रत का सही समय कैसे जानें?", a: "तिथि कब शुरू और कब ख़त्म होती है, यह हमारे मुफ़्त पंचांग में अपनी तारीख और शहर चुनकर देखें। वहीं राहु काल और चौघड़िया भी मिलेंगे।" },
  );
  return list;
}

/** The festival's own page, by the same words the page finds its date with. */
const pageOf = (f: FestivalItem) => livePages.find((p) => f.date.startsWith(String(p.year)) && f.name.includes(p.def.match));

function Row({ f }: { f: FestivalItem }) {
  const page = pageOf(f), name = f.name_hi ?? latin(f.name);
  return (
    <tr>
      <td style={{ width: "5.8rem", whiteSpace: "nowrap", fontWeight: 700, color: "var(--maroon)" }}>{fmtHiShort(f.date)}</td>
      <td style={{ width: "5rem", whiteSpace: "nowrap", color: "var(--muted)" }}>{weekdayHi(f.date)}</td>
      <td>
        <span style={{ fontWeight: 600 }}>{page ? <Link href={`/festivals/${page.slug}/`} style={{ color: "var(--maroon)" }}>{name}</Link> : name}</span>
        {f.major && <span style={{ display: "block", color: "var(--muted)", fontSize: "0.82rem" }}>{latin(f.name)}</span>}
      </td>
    </tr>
  );
}

export default async function FestivalCalendar({ year, other }: { year: number; other: number }) {
  if (isPast(year)) return <Moved href={`/festivals-${year + 1}/`} title={`व्रत और त्योहार ${year + 1}`} />;
  const days = await daysOf(year), big = days.filter((f) => f.major), faqs = questions(year, days);
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  const months = MONTHS_HI.map((name, i) => ({ name, items: days.filter((f) => Number(f.date.slice(5, 7)) === i + 1) })).filter((m) => m.items.length);
  const vrats = liveVratPages.filter((p) => p.year === year), others = livePages.filter((p) => p.year === year);

  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container devanagari guide-article" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Festivals ${year}`, nameHi: `व्रत-त्योहार ${year}` }]} />
        <h1 className="section-heading">व्रत और त्योहार {year}</h1>
        <p className="section-heading-hi">Hindu Calendar {year}: Festivals and Vrat Dates</p>
        <p style={{ textAlign: "center", color: "var(--ink-light)", margin: "0 auto 1.5rem", maxWidth: "36rem" }}>
          पूरे साल के त्योहार, एकादशी, प्रदोष, पूर्णिमा और अमावस्या।
          {/* A finished year's calendar only sends its visitors back here. */}
          {!isPast(other) && <>{" "}{other} के लिए <Link href={`/festivals-${other}`} style={{ color: "var(--maroon)", fontWeight: 600 }}>{other} का कैलेंडर</Link> देखें।</>}
        </p>

        {days.length === 0 ? (
          <p data-missing style={{ textAlign: "center", color: "var(--muted)", padding: "2rem" }}>
            कैलेंडर अपडेट हो रहा है। तब तक <Link href="/tools/panchang">आज का पंचांग</Link> देखें।
          </p>
        ) : (
          <>
            {vrats.length > 0 && <p className="mu-months">{vrats.map((p) => <Link key={p.slug} href={`/vrat/${p.slug}/`}>{p.hi} {p.year}</Link>)}</p>}
            <h2 className="guide-h2">{year} के बड़े त्योहार</h2>
            <div className="planes-wrap">
              <table className="planes-table"><tbody>{big.map((f) => <Row key={f.date + f.name} f={f} />)}</tbody></table>
            </div>

            <AskShivanii hindiOnly hi="व्रत-त्योहार सबके एक हैं, सवाल सबके अलग। अपनी कुंडली की बात पूछें।" topic={`व्रत-त्योहार ${year}`} />

            <h2 className="guide-h2">महीने के हिसाब से सभी व्रत</h2>
            {months.map((m) => (
              <div key={m.name} style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.15rem", color: "var(--maroon-deep)", margin: "1rem 0 0.5rem" }}>{m.name} {year}</h3>
                <div className="planes-wrap">
                  <table className="planes-table"><tbody>{m.items.map((f) => <Row key={f.date + f.name} f={f} />)}</tbody></table>
                </div>
              </div>
            ))}
          </>
        )}

        {others.length > 0 && (
          <>
            <h2 className="guide-h2">त्योहार का नाम चुनें: पूजा का समय और विधि</h2>
            <p className="mu-months">{others.map((p) => <Link key={p.slug} href={`/festivals/${p.slug}/`}>{p.def.hi.replace(/ \(.*\)$/, "")} {p.year}</Link>)}</p>
          </>
        )}

        <h2 className="guide-h2">आम सवाल</h2>
        <div className="faq-list" style={{ margin: "1rem 0 2rem" }}>
          {faqs.map((f) => (
            <details key={f.q} className="faq-item">
              <summary className="faq-q"><span>{f.q}</span><span className="faq-chevron" aria-hidden="true">›</span></summary>
              <div className="faq-a">{f.a}</div>
            </details>
          ))}
        </div>
        <YearLinks here={`/festivals-${year}/`} />
        <EbookPromo price={EBOOK_PRICE} />
        <p style={{ textAlign: "center" }}>
          <Link href="/muhurta">शुभ मुहूर्त {Math.max(year, other)}</Link> · <Link href="/tools/panchang">आज का पंचांग</Link> · <Link href="/rahu-kaal">राहु काल</Link>
        </p>
      </div>
    </section>
  );
}
