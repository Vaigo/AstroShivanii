import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import { BigAnswer, DataTable, Faqs, Missing, Moved, YearLinks } from "@/components/YearPage";
import { fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { fit } from "@/lib/seo";
import { VRAT_PAGES, fullHi, movedTo, nextOf, vratPageBySlug, vratYear, type VratRow } from "@/lib/vrat-pages";

export const generateStaticParams = () => VRAT_PAGES.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const asked = vratPageBySlug((await params).slug);
  if (!asked) return {};
  const page = movedTo(asked) ?? asked, { hi, en, year } = page, rows = (await vratYear(page))?.rows ?? [];
  const what = page.key === "ekadashi" ? "व्रत खोलने का समय" : page.key === "sankashti-chaturthi" ? "चांद निकलने का समय" : page.key === "pradosh-vrat" ? "पूजा का समय" : "तिथि का समय";
  const next = rows[nextOf(rows)];
  return {
    title: { absolute: fit(68, `${hi} ${year}: पूरे साल की तारीखें और समय | ${en} ${year} Dates`, `${hi} ${year}: सभी तारीखें और समय | ${en} ${year}`) },
    description: fit(160, ...[next ? ` अगली: ${fullHi(next.date)} (${next.name})।` : "", next ? ` अगली: ${fullHi(next.date)}।` : ""]
      .map((soon) => `${year} की सभी ${rows.length || ""} ${hi} की तारीखें, दिन और ${what}।${soon} ${en} ${year} full list for India.`.replace(/ {2,}/g, " "))),
    alternates: { canonical: `/vrat/${page.slug}/` },
  };
}

function cells(r: VratRow) {
  return [
    <span key="d" className="yr-date">{fmtHiShort(r.date)}<small>{weekdayHi(r.date)}</small></span>,
    <span key="n">{r.href ? <Link href={r.href}><strong>{r.name}</strong></Link> : <strong>{r.name}</strong>}{r.more && <small>{r.more}</small>}</span>,
    r.time, ...(r.parana !== undefined ? [r.parana] : []),
  ];
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const page = vratPageBySlug((await params).slug);
  if (!page) notFound();
  const moved = movedTo(page);
  if (moved) return <Moved href={`/vrat/${moved.slug}/`} title={`${moved.hi} ${moved.year}`} />;

  const { hi, en, year, key } = page, data = await vratYear(page), rows = data?.rows ?? [];
  const at = nextOf(rows), next = rows[at];
  const list = `${rows.map((r) => `${fmtHiShort(r.date)} (${r.name})`).join(", ")}।`;
  const faqs = [
    ...(rows.length ? [{ q: `${year} में ${hi} कब-कब है?`, a: list }] : []),
    ...(next ? [{ q: `${page.nextHi} ${hi} कब है?`, a: `${fullHi(next.date)} को: ${next.name}।${key === "ekadashi" ? ` व्रत खोलने का समय ${next.parana}।` : key === "sankashti-chaturthi" ? ` दिल्ली में चांद ${next.time} बजे निकलेगा।` : key === "pradosh-vrat" ? ` पूजा का समय ${next.time}।` : ` तिथि ${next.time} तक।`}` }] : []),
    ...page.faqs,
    { q: "ये समय किस शहर के हैं?", a: "दिल्ली के, सूर्य और चंद्रमा की असली स्थिति से निकाले हुए। तिथि का समय पूरे भारत में एक ही रहता है। सूर्योदय, सूर्यास्त और चांद निकलने का समय हर शहर में थोड़ा अलग होता है, इसलिए किसी-किसी महीने में दूर के शहर में एक दिन का फ़र्क आ सकता है।" },
  ];

  return (
    <section className="section">
      <div className="container devanagari guide-article" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Festivals ${year}`, nameHi: `व्रत-त्योहार ${year}`, href: `/festivals-${year}/` }, { name: `${en} ${year}`, nameHi: `${hi} ${year}` }]} />
        <h1 className="section-heading">{hi} {year}: सभी तारीखें</h1>
        <p className="section-heading-hi">{en} {year} Dates and Time</p>

        {rows.length === 0 ? <Missing /> : (
          <>
            {next && (
              <BigAnswer note={<>{next.name}{next.more && ` · ${next.more}`}<br />{key === "ekadashi" ? `व्रत खोलने का समय: ${next.parana}` : key === "sankashti-chaturthi" ? `चांद निकलने का समय (दिल्ली): ${next.time}` : key === "pradosh-vrat" ? `पूजा का समय: ${next.time}` : `तिथि: ${next.time}`}</>}>
                <small>अगली तारीख</small>{fullHi(next.date)}
              </BigAnswer>
            )}
            <h2 className="guide-h2">{hi} {year} की पूरी लिस्ट</h2>
            <DataTable heads={page.heads} rows={rows.map(cells)} mark={at} />
            <p className="mu-note">समय दिल्ली के लिए हैं। अपने शहर और किसी भी तारीख की तिथि <Link href="/tools/panchang/">पंचांग</Link> में देखें।</p>
            {data?.second && (
              <>
                <h2 className="guide-h2">{data.second.title}</h2>
                <DataTable heads={data.second.heads} rows={data.second.rows.map(cells)} mark={nextOf(data.second.rows)} />
              </>
            )}
          </>
        )}

        <h2 className="guide-h2">{hi} क्या है</h2>
        <p className="guide-p">{page.intro}</p>
        <h2 className="guide-h2">{key === "amavasya" ? "अमावस्या पर क्या करते हैं" : "व्रत कैसे रखते हैं"}</h2>
        <p className="guide-p">{page.how}</p>

        <AskShivanii hindiOnly hi="व्रत के साथ मन में कोई सवाल भी है?" topic={`${hi} ${year}`} />
        <Faqs list={faqs} />
        <YearLinks here={`/vrat/${page.slug}/`} />
        <EbookPromo price={EBOOK_PRICE} />
      </div>
    </section>
  );
}
