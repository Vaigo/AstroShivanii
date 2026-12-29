import type { Metadata } from "next";
import Link from "next/link";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import { BigAnswer, DataTable, Faqs, Missing, PairTable, YearLinks } from "@/components/YearPage";
import { RASHI_HI, changes, vakriOf } from "@/lib/gochar";
import { fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { RASHIS } from "@/lib/rashis";
import { clockHi, dateOf } from "@/lib/sky-year";

const YEAR = 2027;
const jupiter = () => changes(`${YEAR}-01-01`, `${YEAR}-12-31`, ["Jupiter"]);

export async function generateMetadata(): Promise<Metadata> {
  const now = await jupiter();
  return {
    title: { absolute: `गुरु गोचर ${YEAR}: ${[...new Set(now.map((c) => RASHI_HI[c.to]))].join(", ")} राशि में कब | Guru Gochar ${YEAR}` },
    description: `गुरु ${now.map((c) => `${fmtHiShort(dateOf(c.at))} को ${RASHI_HI[c.to]}`).join(", ")}${now.length ? " में जाएंगे" : "का गोचर"}। ${YEAR} में बृहस्पति का 12 राशियों पर असर: शादी, पैसा, पढ़ाई, संतान। Jupiter transit ${YEAR}.`,
    alternates: { canonical: `/gochar-${YEAR}/guru/` },
  };
}

const NTH = ["पहला", "दूसरा", "तीसरा", "चौथा", "पांचवां", "छठा", "सातवां", "आठवां", "नौवां", "दसवां", "ग्यारहवां", "बारहवां"];

/** Jupiter in each house from the birth Moon, as the classical books give it, in everyday words. */
const HOUSE: Record<number, { good: boolean; text: string }> = {
  1: { good: false, text: "नई शुरुआत और जगह बदलने का समय। खर्च बढ़ सकता है, सेहत और वज़न पर ध्यान दें।" },
  2: { good: true, text: "पैसा और परिवार दोनों के लिए अच्छा। बचत बढ़ती है और घर में शुभ काम होते हैं।" },
  3: { good: false, text: "मेहनत ज़्यादा, फल थोड़ा धीरे। छोटी यात्राएं और भाई-बहनों की ज़िम्मेदारी रहती है।" },
  4: { good: false, text: "घर, माता-पिता और प्रॉपर्टी के काम ध्यान मांगते हैं। मन को शांत रखें, जल्दबाज़ी न करें।" },
  5: { good: true, text: "संतान, पढ़ाई और प्यार के लिए सबसे अच्छे समय में से एक। नए विचार काम आते हैं।" },
  6: { good: false, text: "काम का दबाव और छोटी बहस हो सकती है। उधार से बचें, दिनचर्या और सेहत संभालें।" },
  7: { good: true, text: "शादी, रिश्ते और साझेदारी के लिए अच्छा समय। रुकी हुई बात आगे बढ़ती है।" },
  8: { good: false, text: "धीरज का समय। बड़े फ़ैसले और जोखिम वाला पैसा टालें, पुराने काम पूरे करें।" },
  9: { good: true, text: "भाग्य का साथ। पढ़ाई, लंबी यात्रा, तीर्थ और गुरु या पिता से मदद के योग।" },
  10: { good: false, text: "काम की जगह पर ज़िम्मेदारी बढ़ती है। नौकरी बदलने का फ़ैसला सोच-समझकर लें।" },
  11: { good: true, text: "कमाई और लाभ का सबसे अच्छा समय। दोस्त और बड़े लोग काम आते हैं।" },
  12: { good: false, text: "खर्च बढ़ता है, पर अक्सर अच्छे कामों पर: यात्रा, पढ़ाई, दान। बजट बनाकर चलें।" },
};

export default async function Page() {
  const [now, vakri] = await Promise.all([jupiter(), vakriOf(YEAR)]);
  const spans = now.length ? [{ to: now[0].from, from: `${YEAR}-01-01` }, ...now.map((c) => ({ to: c.to, from: dateOf(c.at) }))]
    .map((s, i, all) => ({ sign: s.to, from: s.from, until: all[i + 1]?.from ?? null })) : [];
  const house = (sign: number, rashi: number) => ((sign - rashi + 12) % 12) + 1;
  const long = [...spans].sort((a, b) => span(b) - span(a)).slice(0, 2).sort((a, b) => a.from.localeCompare(b.from));
  const goodIn = (sign: number) => RASHIS.filter((r) => HOUSE[house(sign, r.index)].good).map((r) => r.name_hi).join(", ");
  const back = vakri.filter((v) => v.graha === "Jupiter");
  const label = (s: { from: string; until: string | null }) => (s.until ? `${fmtHiShort(s.from)} से ${fmtHiShort(s.until)}` : `${fmtHiShort(s.from)} से`);
  const faqs = now.length ? [
    { q: `${YEAR} में गुरु कब और किस राशि में जाएंगे?`, a: `${now.map((c) => `${fmtHi(dateOf(c.at))} को ${clockHi(c.at)} बजे ${RASHI_HI[c.to]} में${c.vakri ? " (वक्री चाल से)" : ""}`).join(", ")}।` },
    ...long.map((s) => ({ q: `${RASHI_HI[s.sign]} के गुरु ${YEAR} में किन राशियों के लिए अच्छे हैं?`, a: `${label(s)} तक गुरु ${RASHI_HI[s.sign]} में हैं। परंपरा में चंद्र राशि से दूसरे, पांचवें, सातवें, नवें और ग्यारहवें गुरु शुभ माने जाते हैं, यानी इस समय ${goodIn(s.sign)} राशि के लिए।` })),
    ...(back.length ? [{ q: "गुरु वक्री कब हैं?", a: `${back.map((v) => `${fmtHi(dateOf(v.from))} से ${fmtHi(dateOf(v.to))}`).join(" और ")} तक।` }] : []),
    { q: "क्या गुरु के गोचर से शादी का समय पता चलता है?", a: "गोचर एक इशारा देता है, पर अकेले उससे शादी का समय नहीं निकलता। उसके लिए कुंडली का सातवां घर और चल रही दशा भी देखनी होती है।" },
  ] : [];

  return (
    <section className="section">
      <div className="container devanagari guide-article" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Gochar ${YEAR}`, nameHi: `ग्रह गोचर ${YEAR}`, href: `/gochar-${YEAR}/` }, { name: `Jupiter Transit ${YEAR}`, nameHi: `गुरु गोचर ${YEAR}` }]} />
        <h1 className="section-heading">गुरु गोचर {YEAR}: 12 राशियों पर असर</h1>
        <p className="section-heading-hi">Guru Gochar {YEAR}: Jupiter Transit Dates</p>

        {!now.length ? <Missing /> : (
          <>
            <BigAnswer note={now.map((c) => `${fmtHiShort(dateOf(c.at))}, ${weekdayHi(dateOf(c.at))}: ${RASHI_HI[c.to]} में`).join(" · ")}>{YEAR} में गुरु {now.length} बार राशि बदलेंगे</BigAnswer>
            <PairTable rows={[
              ...spans.map((s): [string, string] => [label(s), `${RASHI_HI[s.sign]} राशि में${s.sign === 3 ? " (उच्च के, सबसे मज़बूत)" : ""}`]),
              ...back.map((v): [string, string] => ["वक्री", `${fmtHi(dateOf(v.from))} से ${fmtHi(dateOf(v.to))}`]),
            ]} />

            <h2 className="guide-h2">आपकी राशि से गुरु किस घर में हैं</h2>
            <DataTable heads={["राशि", ...long.map((s) => `${label(s)} (${RASHI_HI[s.sign]})`)]} rows={RASHIS.map((r) => [
              <Link key="r" href={`#${r.slug}`}><strong>{r.name_hi}</strong></Link>,
              ...long.map((s) => { const h = house(s.sign, r.index); return `${NTH[h - 1]} घर, ${HOUSE[h].good ? "शुभ" : "मेहनत का समय"}`; }),
            ])} />
            <p className="guide-p">कर्क में गुरु उच्च के होते हैं, इसलिए उन महीनों में जिन राशियों के लिए घर शुभ नहीं है, उन्हें भी फल नरम मिलता है।</p>
            <p className="mu-note">यह चंद्र राशि से है। अपनी राशि नहीं पता? <Link href="/tools/kundli/">मुफ़्त कुंडली</Link> में देखें।</p>

            {RASHIS.map((r) => (
              <div key={r.slug} id={r.slug} style={{ scrollMarginTop: "1rem" }}>
                <h3 className="yr-h3">{r.name_hi} राशि: गुरु गोचर {YEAR}</h3>
                {long.map((s) => <p key={s.from} className="guide-p"><strong>{label(s)}:</strong> {HOUSE[house(s.sign, r.index)].text}</p>)}
                <p className="guide-p"><Link href={`/rashifal-2027/${r.slug}/`}>{r.name_hi} राशिफल {YEAR}: पूरे साल, हर महीना →</Link></p>
              </div>
            ))}
          </>
        )}

        <AskShivanii hindiOnly hi="गुरु का यह साल आपकी शादी, पैसे या संतान के लिए कैसा है?" topic={`गुरु गोचर ${YEAR}`} />
        {faqs.length > 0 && <Faqs list={faqs} />}
        <YearLinks here={`/gochar-${YEAR}/guru/`} />
        <EbookPromo price={EBOOK_PRICE} />
      </div>
    </section>
  );
}

const span = (s: { from: string; until: string | null }) => Date.parse(s.until ?? `${YEAR}-12-31`) - Date.parse(s.from);
