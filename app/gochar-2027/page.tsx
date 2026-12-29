import type { Metadata } from "next";
import Link from "next/link";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import { DataTable, Faqs, Missing, PairTable, YearLinks } from "@/components/YearPage";
import { GRAHA_HI, RASHI_HI, changes, vakriOf } from "@/lib/gochar";
import { fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import { clockHi, dateOf } from "@/lib/sky-year";

const YEAR = 2027;
export const metadata: Metadata = {
  title: { absolute: `ग्रह गोचर ${YEAR}: शनि, गुरु, मंगल कब राशि बदलेंगे | Gochar ${YEAR}` },
  description: `${YEAR} में कौन सा ग्रह कब किस राशि में जाएगा और कब वक्री होगा: शनि, गुरु, मंगल, सूर्य, शुक्र और बुध की पूरी लिस्ट, तारीख और समय के साथ। Planet transits ${YEAR}.`,
  alternates: { canonical: `/gochar-${YEAR}/` },
};

/** The slow ones first: they are what the year is known by. */
const ORDER = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury"];
const WHAT: Record<string, string> = {
  Saturn: "शनि एक राशि में लगभग ढाई साल रहते हैं। साढ़े साती और ढैया इन्हीं के गोचर से बनती है।",
  Jupiter: "गुरु एक राशि में लगभग एक साल रहते हैं। शादी, संतान, पढ़ाई और पैसे के बड़े मौके इनसे देखे जाते हैं।",
  Mars: "मंगल एक राशि में लगभग डेढ़ महीना रहते हैं, पर वक्री हों तो कई महीने रुक जाते हैं।",
  Sun: "सूर्य हर महीने राशि बदलते हैं। इसी दिन को संक्रांति कहते हैं।",
  Venus: "शुक्र एक राशि में लगभग 25 दिन रहते हैं। प्यार, शादी और सुख-सुविधा इनसे देखी जाती है।",
  Mercury: "बुध एक राशि में लगभग 3 हफ़्ते रहते हैं और साल में तीन बार वक्री होते हैं।",
};

export default async function Page() {
  const [all, vakri] = await Promise.all([changes(`${YEAR}-01-01`, `${YEAR}-12-31`), vakriOf(YEAR)]);
  const of = (g: string) => all.filter((c) => c.graha === g);
  const say = (g: string) => of(g).map((c) => `${fmtHiShort(dateOf(c.at))} को ${RASHI_HI[c.to]} में`).join(", ");
  const nodes = [...of("Rahu"), ...of("Ketu")];
  const faqs = all.length ? [
    { q: `${YEAR} में शनि कब राशि बदलेंगे?`, a: `शनि ${say("Saturn")} जाएंगे।` },
    { q: `${YEAR} में गुरु कब राशि बदलेंगे?`, a: `गुरु ${say("Jupiter")} जाएंगे।` },
    ...(nodes.length ? [] : [{ q: `क्या ${YEAR} में राहु और केतु राशि बदलेंगे?`, a: `नहीं। पूरे ${YEAR} में राहु मकर राशि में और केतु कर्क राशि में रहेंगे।` }]),
    { q: `${YEAR} में कौन से ग्रह वक्री होंगे?`, a: `${vakri.map((v) => `${GRAHA_HI[v.graha]} (${fmtHi(dateOf(v.from))} से ${fmtHi(dateOf(v.to))})`).join(", ")}।` },
    { q: "गोचर का असर किस राशि से देखते हैं?", a: "जन्म राशि यानी चंद्र राशि से: जन्म के समय चंद्रमा जिस राशि में था। गोचर सबके लिए एक जैसा होता है, पर उसका असर आपकी कुंडली और दशा से तय होता है।" },
  ] : [];

  return (
    <section className="section">
      <div className="container devanagari guide-article" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Gochar ${YEAR}`, nameHi: `ग्रह गोचर ${YEAR}` }]} />
        <h1 className="section-heading">ग्रह गोचर {YEAR}: कौन सा ग्रह कब राशि बदलेगा</h1>
        <p className="section-heading-hi">Planet Transits {YEAR}, Indian Time</p>

        {all.length === 0 ? <Missing /> : (
          <>
            <PairTable rows={[
              [<Link key="s" href={`/gochar-${YEAR}/shani/`}>शनि गोचर {YEAR}</Link>, say("Saturn")],
              [<Link key="g" href={`/gochar-${YEAR}/guru/`}>गुरु गोचर {YEAR}</Link>, say("Jupiter")],
              ["राहु और केतु", nodes.length ? [...of("Rahu")].map((c) => `राहु ${fmtHiShort(dateOf(c.at))} को ${RASHI_HI[c.to]} में`).join(", ") : "पूरे साल राहु मकर में, केतु कर्क में"],
              [<Link key="e" href={`/grahan-${YEAR}/`}>ग्रहण {YEAR}</Link>, "सूर्य और चंद्र ग्रहण की तारीखें"],
            ]} />
            {ORDER.map((g) => (
              <div key={g} id={g.toLowerCase()} style={{ scrollMarginTop: "1rem" }}>
                <h2 className="guide-h2">{GRAHA_HI[g]} का गोचर {YEAR}</h2>
                <p className="guide-p">{WHAT[g]}</p>
                <DataTable heads={["तारीख", "समय", "किस राशि में"]} rows={of(g).map((c) => [
                  <span key="d" className="yr-date">{fmtHiShort(dateOf(c.at))}<small>{weekdayHi(dateOf(c.at))}</small></span>, clockHi(c.at),
                  <span key="r"><strong>{RASHI_HI[c.to]}</strong><small>{RASHI_HI[c.from]} से{c.vakri ? ", वक्री चाल से" : ""}</small></span>,
                ])} />
              </div>
            ))}
            {vakri.length > 0 && (
              <>
                <h2 className="guide-h2">{YEAR} में वक्री ग्रह</h2>
                <p className="guide-p">वक्री यानी धरती से देखने पर ग्रह उल्टा चलता दिखता है। इस समय नए काम की जगह रुके हुए काम पूरे करना अच्छा माना जाता है।</p>
                <DataTable heads={["ग्रह", "कब से", "कब तक"]} rows={vakri.map((v) => [
                  <strong key="g">{GRAHA_HI[v.graha]}</strong>,
                  <span key="a">{fmtHi(dateOf(v.from))}<small>{RASHI_HI[v.signs[0]]} में</small></span>, <span key="b">{fmtHi(dateOf(v.to))}<small>{RASHI_HI[v.signs[1]]} में</small></span>,
                ])} />
              </>
            )}
            <p className="mu-note">तारीख और समय भारतीय समय (IST) में, लाहिरी अयनांश से। राहु से परेशान हैं? <Link href="/guides/rahu-ke-upay/">राहु के उपाय</Link> पढ़ें।</p>
          </>
        )}

        <AskShivanii hindiOnly hi="यह गोचर आपकी कुंडली में क्या करेगा?" topic={`ग्रह गोचर ${YEAR}`} />
        {faqs.length > 0 && <Faqs list={faqs} />}
        <YearLinks here={`/gochar-${YEAR}/`} />
        <EbookPromo price={EBOOK_PRICE} />
      </div>
    </section>
  );
}
