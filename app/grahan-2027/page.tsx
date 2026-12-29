import type { Metadata } from "next";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import { BigAnswer, DataTable, Faqs, Missing, PairTable, YearLinks } from "@/components/YearPage";
import { RASHI_HI, eclipseInCities, eclipses, sutakSun, type Grahan } from "@/lib/gochar";
import { fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { clockHi, dayEn, momentHi, spanHi } from "@/lib/sky-year";

const YEAR = 2027;
const full = (d: string) => `${fmtHi(d)}, ${weekdayHi(d)}`;
const kind = (e: Grahan) => `${e.type} ${e.sun ? "सूर्य" : "चंद्र"} ग्रहण`;
/** Nothing that counts as an eclipse is seen of the outer shadow, so nothing is kept for it. */
const inIndia = (e: Grahan) => (e.penumbral ? "बिना यंत्र के पता नहीं चलता, सूतक नहीं" : e.seen ? (e.sun ? "हाँ, आंशिक दिखेगा" : "हाँ") : "नहीं, सूतक नहीं");

export async function generateMetadata(): Promise<Metadata> {
  const seen = (await eclipses(YEAR)).find((e) => e.seen);
  return {
    title: { absolute: `ग्रहण ${YEAR}: सूर्य और चंद्र ग्रहण कब है, सूतक | Grahan ${YEAR}` },
    description: `${seen ? `भारत में ${fmtHi(seen.date)} का सूर्य ग्रहण दिखेगा: दिल्ली में ${spanHi(seen.seen!)}। ` : ""}${YEAR} के सभी ग्रहण, आपके शहर का समय और सूतक। Surya Grahan ${seen ? dayEn(seen.date) : YEAR}.`,
    alternates: { canonical: `/grahan-${YEAR}/` },
  };
}

export default async function Page() {
  const [list, after] = await Promise.all([eclipses(YEAR), eclipses(YEAR + 1)]);
  const main = list.find((e) => e.seen), [cities, sutak] = main ? await Promise.all([eclipseInCities(main.date), sutakSun(main.seen!.start)]) : [[], null];
  const nextSeen = after.find((e) => e.seen);
  const faqs = [
    ...(list.length ? [{ q: `${YEAR} में कितने ग्रहण हैं?`, a: `कुल ${list.length}: ${list.map((e) => `${fmtHiShort(e.date)} (${kind(e)})`).join(", ")}।` }] : []),
    ...(main ? [
      { q: `भारत में ${YEAR} का कौन सा ग्रहण दिखेगा?`, a: `${full(main.date)} का सूर्य ग्रहण। भारत में यह आंशिक दिखेगा: दिल्ली में ${spanHi(main.seen!)}, सबसे ज़्यादा ${clockHi(main.seen!.greatest)} पर। पूर्ण ग्रहण स्पेन, मिस्र और सऊदी अरब जैसे देशों में दिखेगा, भारत में नहीं।` },
      ...(sutak ? [{ q: `${fmtHiShort(main.date)} के सूर्य ग्रहण का सूतक कब से है?`, a: `सूर्य ग्रहण का सूतक चार पहर पहले लगता है: दिल्ली में ${momentHi(sutak)} से। ग्रहण ख़त्म होते ही, ${clockHi(main.seen!.end)} पर, सूतक भी ख़त्म हो जाता है। बच्चों, बुज़ुर्गों, बीमार लोगों और गर्भवती महिलाओं के लिए सूतक के नियम ढीले माने जाते हैं।` }] : []),
    ] : []),
    { q: "जो ग्रहण भारत में न दिखे, क्या उसका सूतक लगता है?", a: "नहीं। सूतक वहीं माना जाता है जहां ग्रहण दिखे। उपच्छाया चंद्र ग्रहण में चांद पर सिर्फ़ हल्की बाहरी छाया पड़ती है, इसलिए उसका भी सूतक नहीं माना जाता। मंदिर खुले रहते हैं और रोज़ के काम चलते हैं।" },
    { q: "क्या गर्भवती महिलाओं पर ग्रहण का असर पड़ता है?", a: "परंपरा में घर के अंदर रहने को कहा जाता है, पर विज्ञान में इससे नुक़सान का कोई प्रमाण नहीं है। खाना-पानी और दवाई न छोड़ें, और कोई भी परेशानी हो तो डॉक्टर से बात करें।" },
    { q: "सूर्य ग्रहण को कैसे देखें?", a: "कभी भी खाली आंख, धूप के चश्मे, एक्स-रे फ़िल्म या दूरबीन से न देखें, आंखों को हमेशा के लिए नुक़सान हो सकता है। सिर्फ़ ISO 12312-2 वाले ग्रहण चश्मे से देखें, या काग़ज़ में छोटा छेद करके ज़मीन पर उसकी परछाईं देखें।" },
    ...(nextSeen ? [{ q: `${YEAR} के बाद भारत में अगला ग्रहण कब दिखेगा?`, a: `${full(nextSeen.date)} को ${kind(nextSeen)}, दिल्ली में ${spanHi(nextSeen.seen!)}।` }] : []),
  ];

  return (
    <section className="section">
      <div className="container devanagari guide-article" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Festivals ${YEAR}`, nameHi: `व्रत-त्योहार ${YEAR}`, href: `/festivals-${YEAR}/` }, { name: `Eclipses ${YEAR}`, nameHi: `ग्रहण ${YEAR}` }]} />
        <h1 className="section-heading">ग्रहण {YEAR}: सूर्य और चंद्र ग्रहण कब है</h1>
        <p className="section-heading-hi">Surya Grahan and Chandra Grahan {YEAR} in India</p>

        {list.length === 0 ? <Missing /> : (
          <>
            {main && <BigAnswer note={<>सूर्य ग्रहण, भारत में आंशिक दिखेगा। दिल्ली: {spanHi(main.seen!)}</>}><small>भारत में दिखने वाला ग्रहण</small>{full(main.date)}</BigAnswer>}
            <h2 className="guide-h2">{YEAR} के सभी ग्रहण</h2>
            <DataTable heads={["तारीख", "ग्रहण", "राशि", "भारत में दिखेगा?"]} mark={main && list.indexOf(main)} rows={list.map((e) => [
              <span key="d" className="yr-date">{fmtHiShort(e.date)}<small>{weekdayHi(e.date)}</small></span>,
              <span key="k"><strong>{kind(e)}</strong><small>सबसे ज़्यादा: {clockHi(e.greatest)}</small></span>,
              <span key="r">{RASHI_HI[e.rashi]}<small>{e.nakshatra}</small></span>, inIndia(e),
            ])} />

            {main && (
              <>
                <h2 className="guide-h2">{fmtHi(main.date)} का सूर्य ग्रहण: सूतक और समय</h2>
                <PairTable rows={[
                  ...(sutak ? [["सूतक शुरू", momentHi(sutak)] as [string, string]] : []),
                  ["ग्रहण शुरू (दिल्ली)", clockHi(main.seen!.start)], ["सबसे ज़्यादा", clockHi(main.seen!.greatest)],
                  ["ग्रहण और सूतक ख़त्म", clockHi(main.seen!.end)], ["सूर्य का कितना हिस्सा ढकेगा", `दिल्ली में लगभग ${Math.round(main.seen!.covered * 100)}%`],
                ]} />
                <h2 className="guide-h2">आपके शहर में ग्रहण का समय</h2>
                <DataTable heads={["शहर", "शुरू", "सबसे ज़्यादा", "ख़त्म", "कितना ढकेगा"]} rows={cities.map(({ city, seen }) => (seen
                  ? [city.hi, clockHi(seen.start), clockHi(seen.greatest), clockHi(seen.end), seen.covered < 0.01 ? "1% से कम" : `${Math.round(seen.covered * 100)}%`]
                  : [city.hi, "नहीं दिखेगा", "", "", ""]))} />
                <p className="mu-note">समय भारतीय समय (IST) में हैं। बादल या ऊंची इमारत हो तो ग्रहण नहीं दिखेगा।</p>
              </>
            )}

            <h2 className="guide-h2">सूतक में क्या करते हैं</h2>
            <p className="guide-p">
              परंपरा में सूतक लगने के बाद खाना नहीं बनाते, मूर्ति नहीं छूते और मंदिर के पट बंद रहते हैं। बने हुए खाने और पानी में तुलसी का पत्ता डाल दिया जाता है।
              ग्रहण के समय मंत्र जाप और भजन किया जाता है, और ख़त्म होने के बाद स्नान और दान होता है। बच्चे, बुज़ुर्ग और बीमार लोग समय पर खाना और दवाई लें।
            </p>

            {after.length > 0 && (
              <>
                <h2 className="guide-h2">{YEAR + 1} के ग्रहण</h2>
                <DataTable heads={["तारीख", "ग्रहण", "भारत में दिखेगा?"]} rows={after.map((e) => [fmtHi(e.date), kind(e), e.seen ? `हाँ, दिल्ली में ${spanHi(e.seen)}` : inIndia(e)])} />
              </>
            )}
          </>
        )}

        <AskShivanii hindiOnly hi="ग्रहण को लेकर मन में कोई डर या सवाल है?" topic={`ग्रहण ${YEAR}`} />
        <Faqs list={faqs} />
        <YearLinks here={`/grahan-${YEAR}/`} />
        <EbookPromo price={EBOOK_PRICE} />
      </div>
    </section>
  );
}
