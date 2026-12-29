import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import { BigAnswer, DataTable, Faqs, Missing, Moved, PairTable, YearLinks } from "@/components/YearPage";
import { FESTIVAL_PAGES, computeFestival, festivalDate, festivalPageBySlug, livePages, movedTo, type FestivalPage } from "@/lib/festival-pages";
import { fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { choghadiyaHi, timeRangeHi } from "@/lib/panchang-words";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { fit } from "@/lib/seo";
import { dayEn, spanHi } from "@/lib/sky-year";

export const generateStaticParams = () => FESTIVAL_PAGES.map((p) => ({ slug: p.slug }));

const full = (d: string) => `${fmtHi(d)}, ${weekdayHi(d)}`;
/** The same without the year, where the sentence has just named it. */
const day = (d: string) => `${fmtHiShort(d)}, ${weekdayHi(d)}`;

/** "7 से 15 अप्रैल", "15 सितंबर से 29 सितंबर" */
function daysHi({ from, to }: { from: string; to: string }): string {
  return from.slice(0, 7) === to.slice(0, 7) ? `${Number(from.slice(8))} से ${fmtHiShort(to)}` : `${fmtHiShort(from)} से ${fmtHiShort(to)}`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const asked = festivalPageBySlug((await params).slug);
  if (!asked) return {};
  const page = movedTo(asked) ?? asked, { def, year } = page, c = await computeFestival(page);
  const when = c.lasts ? daysHi(c.lasts) : c.date ? fmtHiShort(c.date) : null;
  // What people ask of the day: the moonrise of Karwa Chauth, the bathing hours of Sankranti, else the first puja.
  const first = c.hours[def.special === "sankranti" || def.cities === "moonrise" ? 1 : 0] ?? c.hours[0], short = def.hi.replace(/ \(.*\)$/, "");
  const lead = `${short} ${year} कब है${when ? `: ${when}` : "?"}`, en = def.en.split(/ \/ |, /)[0];
  return {
    title: { absolute: fit(68, `${lead} | ${en} ${year} Date, Time`, `${lead} | ${en} ${year} Date`, `${lead} | ${en} ${year}`, `${lead} | ${def.key === "navratri" ? "Navratri" : en} ${year}`) },
    description: c.date
      ? fit(160, ...[first?.hi, first?.hi.replace(/ \(.*\)$/, "").replace(/^.*, /, "")].flatMap((name) => ["पूजा विधि, महत्व और आम सवाल।", "पूजा विधि और महत्व।"].map((rest) =>
        `${short} ${year} में ${c.lasts ? `${daysHi(c.lasts)} तक` : `${day(c.date!)} को`} है।${first ? ` ${name}: ${first.value}।` : ""} ${rest} ${en}: ${dayEn(c.lasts?.from ?? c.date!)}.`)))
      : `${def.hi} ${year} की तारीख, पूजा का समय, विधि और महत्व।`,
    alternates: { canonical: `/festivals/${page.slug}/` },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const page = festivalPageBySlug((await params).slug);
  if (!page) notFound();
  const moved = movedTo(page);
  if (moved) return <Moved href={`/festivals/${moved.slug}/`} title={`${moved.def.hi} ${moved.year} कब है`} />;

  const { def, year } = page, c = await computeFestival(page), next = await festivalDate(def, year + 1);
  const short = def.hi.replace(/ \(.*\)$/, "");
  const slots = c.shubhSlots.map((s) => `${choghadiyaHi(s.name)} ${timeRangeHi(s.start, s.end)}`);
  const faqs = [
    ...(c.date ? [{
      q: `${short} ${year} में कब है?`,
      a: `${def.hi} ${year} में ${c.lasts ? `${day(c.lasts.from)} से ${day(c.lasts.to)} तक` : `${day(c.date)} को`} है।${c.tithi ? ` ${def.tithiHi} तिथि ${spanHi(c.tithi, true)} तक रहेगी।` : ""}`,
    }] : []),
    ...c.faqs,
    ...(def.hours && c.hours.length ? [{ q: `${short} ${year} पर पूजा का सही समय क्या है?`, a: `${c.hours.map((h) => `${h.hi}: ${h.value}`).join("। ")}। ये समय दिल्ली के हैं, दूसरे शहरों में कुछ मिनट का अंतर होता है।` }] : []),
    ...(def.faqs ?? []),
    ...(next ? [{ q: `${short} ${year + 1} में कब है?`, a: `${def.special === "pitru" ? `पितृ पक्ष ${full(next)} से शुरू होगा` : `${full(next)} को`}।` }] : []),
    { q: "अलग-अलग कैलेंडर में तारीख अलग क्यों होती है?", a: "तिथि घड़ी के दिन से नहीं चलती: वह दिन या रात में कभी भी बदल सकती है। हर त्योहार उस दिन मनाया जाता है जिस दिन उसकी तिथि पूजा के समय मौजूद हो। शहर या परंपरा बदलने से कभी-कभी एक दिन का फ़र्क आ जाता है। यहां की तारीखें दिल्ली के लिए हैं।" },
  ];
  const event = c.date && !c.over ? {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${def.en} ${year} (${def.hi})`,
    startDate: c.lasts?.from ?? c.date,
    endDate: c.lasts?.to ?? c.date,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    // A country, not a street: the festival is kept everywhere. No organizer, performer or offer either: there is none.
    location: { "@type": "Place", name: "India", address: { "@type": "PostalAddress", addressCountry: "IN" } },
    image: ["https://astroshivanii.com/og-image.png"],
    description: def.intro,
  } : null;
  const others = livePages.filter((p) => p.year === year && p.def.key !== def.key);

  return (
    <section className="section">
      {event && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(event) }} />}
      <div className="container devanagari guide-article" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Festivals ${year}`, nameHi: `व्रत-त्योहार ${year}`, href: `/festivals-${year}/` }, { name: `${def.en} ${year}`, nameHi: short }]} />
        <h1 className="section-heading">{def.hi} {year} कब है</h1>
        <p className="section-heading-hi">{def.en} {year}: Date and Puja Time</p>

        {!c.date ? <Missing /> : (
          <>
            <BigAnswer note={c.over ? <>यह दिन बीत चुका है।{next && <> अगली बार: <strong>{full(next)}</strong></>}</> : c.tithi && <>{def.tithiHi} तिथि: {spanHi(c.tithi, true)}</>}>
              {c.lasts ? `${daysHi(c.lasts)} ${year}` : full(c.date)}
            </BigAnswer>
            <NextYear page={page} />

            {(c.hours.length > 0 || slots.length > 0) && (
              <>
                <h2 className="guide-h2">{short} {year}: सही समय</h2>
                <PairTable rows={[
                  ...c.hours.map((h): [string, string] => [h.hi, h.value]),
                  ...(slots.length && def.special !== "pitru" ? [["दिन के शुभ चौघड़िया", slots.join(", ")] as [string, string]] : []),
                ]} />
                {c.note && <p className="guide-p">{c.note}</p>}
                <p className="mu-note">
                  समय दिल्ली के सूर्योदय और सूर्यास्त से निकाले गए हैं। अपने शहर का समय <Link href="/tools/panchang/">पंचांग</Link> और{" "}
                  <Link href="/choghadiya/">चौघड़िया</Link> में देखें।
                </p>
              </>
            )}

            {c.datesTitle && (
              <>
                <h2 className="guide-h2">{c.datesTitle}</h2>
                <DataTable heads={["क्या है", "तारीख", "दिन"]} rows={c.dates.map((d) => [d.hi, fmtHi(d.date), weekdayHi(d.date)])} />
              </>
            )}

            {c.cities.length > 0 && (
              <>
                <h2 className="guide-h2">{def.cities === "moonrise" ? `${short} ${year}: आपके शहर में चांद कब निकलेगा` : `छठ पूजा ${year}: आपके शहर में अर्घ्य का समय`}</h2>
                <DataTable heads={["शहर", ...c.cityHeads]} rows={c.cities.map((r) => [r.city.hi, ...r.values])} />
                {def.cities === "moonrise" && <p className="mu-note">पहाड़, इमारत या बादल हों तो चांद इससे कुछ मिनट बाद दिखता है।</p>}
              </>
            )}
          </>
        )}

        <h2 className="guide-h2">{short} क्यों मनाते हैं</h2>
        <p className="guide-p">{def.intro}</p>
        <h2 className="guide-h2">पूजा विधि</h2>
        <p className="guide-p">{def.vidhi}</p>
        {def.special === "pitru" && <p className="guide-p"><Link href="/guides/pitru-dosha/">पितृ दोष क्या है और उसके उपाय →</Link></p>}

        <AskShivanii hindiOnly hi="पूजा के साथ घर-परिवार की कोई बात भी पूछनी है?" topic={`${short} ${year}`} />
        <Faqs list={faqs} />

        <h2 className="guide-h2">{year} के दूसरे त्योहार</h2>
        <p className="mu-months">{others.map((p) => <Link key={p.slug} href={`/festivals/${p.slug}/`}>{p.def.hi.replace(/ \(.*\)$/, "")}</Link>)}</p>
        <YearLinks here={`/festivals/${page.slug}/`} />
        <EbookPromo price={EBOOK_PRICE} />
      </div>
    </section>
  );
}

/** The page of the year after, while both have one. */
function NextYear({ page }: { page: FestivalPage }) {
  const p = FESTIVAL_PAGES.find((o) => o.def.key === page.def.key && o.year === page.year + 1);
  return p ? <p style={{ textAlign: "center" }}><Link href={`/festivals/${p.slug}/`} className="btn btn-secondary">{p.def.hi.replace(/ \(.*\)$/, "")} {p.year} कब है →</Link></p> : null;
}
