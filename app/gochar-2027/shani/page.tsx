import type { Metadata } from "next";
import Link from "next/link";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import EbookPromo from "@/components/EbookPromo";
import { BigAnswer, DataTable, Faqs, Missing, PairTable, YearLinks } from "@/components/YearPage";
import { RASHI_HI, changes, vakriOf } from "@/lib/gochar";
import { fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { EBOOK_PRICE, SHANI_2027 } from "@/lib/rashifal2027";
import { RASHIS } from "@/lib/rashis";
import { clockHi, dateOf } from "@/lib/sky-year";

const YEAR = 2027;
/** This year's changes, and the next one after it. */
const saturn = async () => {
  const all = await changes(`${YEAR}-01-01`, `${YEAR + 1}-12-31`, ["Saturn"]);
  return { now: all.filter((c) => dateOf(c.at) <= `${YEAR}-12-31`), next: all.find((c) => dateOf(c.at) > `${YEAR}-12-31`) };
};

export async function generateMetadata(): Promise<Metadata> {
  const { now } = await saturn(), first = now[0];
  return {
    title: { absolute: `शनि गोचर ${YEAR}: ${first ? `${fmtHiShort(dateOf(first.at))} को ${RASHI_HI[first.to]} में, ` : ""}साढ़े साती किस पर | Shani Gochar ${YEAR}` },
    description: `शनि ${now.map((c) => `${fmtHi(dateOf(c.at))} को ${RASHI_HI[c.to]}`).join(" और ")}${now.length ? " राशि में जाएंगे" : `का ${YEAR} का गोचर`}। ${YEAR} में साढ़े साती और ढैया किस राशि पर है, 12 राशियों पर असर और आसान उपाय।`,
    alternates: { canonical: `/gochar-${YEAR}/shani/` },
  };
}

export default async function Page() {
  const [{ now, next }, vakri] = await Promise.all([saturn(), vakriOf(YEAR)]);
  const back = vakri.find((v) => v.graha === "Saturn"), [into, out] = now;
  const group = (re: RegExp) => RASHIS.filter((r) => re.test(SHANI_2027[r.slug].short)).map((r) => r.name_hi).join(", ");
  const sade = RASHIS.filter((r) => /^साढ़े साती/.test(SHANI_2027[r.slug].short)).map((r) => r.name_hi);
  const faqs = now.length ? [
    { q: `${YEAR} में शनि कब राशि बदलेंगे?`, a: `${now.map((c) => `${fmtHi(dateOf(c.at))} को ${clockHi(c.at)} बजे शनि ${RASHI_HI[c.from]} से ${RASHI_HI[c.to]} में${c.vakri ? " (वक्री चाल से वापस)" : ""}`).join(", फिर ")} जाएंगे।${next ? ` इसके बाद ${fmtHi(dateOf(next.at))} को शनि ${RASHI_HI[next.to]} में आकर लंबे समय तक रहेंगे।` : ""}` },
    { q: `${YEAR} में साढ़े साती किन राशियों पर है?`, a: `${sade.join(", ")} पर। ${SHANI_2027.vrishabh.text.replace("पूरे साल नहीं। सिर्फ़ ", "वृषभ राशि पर सिर्फ़ ")}` },
    { q: `${YEAR} में ढैया किन राशियों पर है?`, a: `${group(/^ढैया/)} पर, पर जून से अक्टूबर तक इन्हें विराम मिलता है। उन्हीं महीनों में ${group(/ढैया की झलक/)} पर ढैया की झलक रहेगी।` },
    ...(back ? [{ q: `${YEAR} में शनि वक्री कब होंगे?`, a: `${fmtHi(dateOf(back.from))} से ${fmtHi(dateOf(back.to))} तक।` }] : []),
    { q: "क्या साढ़े साती हमेशा बुरी होती है?", a: "नहीं। साढ़े साती मेहनत, ज़िम्मेदारी और धैर्य का समय है। बहुत से लोगों को इसी समय नौकरी, घर या बड़ी सफलता मिलती है। असर इस पर टिका है कि आपकी कुंडली में शनि कहां बैठे हैं और कौन सी दशा चल रही है।" },
  ] : [];

  return (
    <section className="section">
      <div className="container devanagari guide-article" style={{ maxWidth: "860px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: `Gochar ${YEAR}`, nameHi: `ग्रह गोचर ${YEAR}`, href: `/gochar-${YEAR}/` }, { name: `Saturn Transit ${YEAR}`, nameHi: `शनि गोचर ${YEAR}` }]} />
        <h1 className="section-heading">शनि गोचर {YEAR}: साढ़े साती और ढैया किस राशि पर</h1>
        <p className="section-heading-hi">Shani Gochar {YEAR}: Saturn in Meen and Mesh</p>

        {!into ? <Missing /> : (
          <>
            <BigAnswer note={<>{clockHi(into.at)} बजे, {RASHI_HI[into.from]} से {RASHI_HI[into.to]} राशि में{out && <>। {fmtHi(dateOf(out.at))} को वापस {RASHI_HI[out.to]} में</>}</>}>
              {fmtHi(dateOf(into.at))}, {weekdayHi(dateOf(into.at))}
            </BigAnswer>
            <PairTable rows={[
              [`1 जनवरी से ${fmtHiShort(dateOf(into.at))}`, `${RASHI_HI[into.from]} राशि में`],
              ...(out ? [[`${fmtHiShort(dateOf(into.at))} से ${fmtHiShort(dateOf(out.at))}`, `${RASHI_HI[into.to]} राशि में (नीच के)`], [`${fmtHiShort(dateOf(out.at))} से साल के अंत तक`, `फिर ${RASHI_HI[out.to]} राशि में`]] as [string, string][] : []),
              ...(back ? [["वक्री", `${fmtHi(dateOf(back.from))} से ${fmtHi(dateOf(back.to))}`] as [string, string]] : []),
              ...(next ? [["इसके बाद", `${fmtHi(dateOf(next.at))} को ${RASHI_HI[next.to]} में`] as [string, string]] : []),
            ]} />
          </>
        )}

        <h2 className="guide-h2">12 राशियों पर शनि का असर {YEAR}</h2>
        <DataTable heads={["राशि", "साढ़े साती / ढैया"]} rows={RASHIS.map((r) => [<Link key="r" href={`#${r.slug}`}><strong>{r.name_hi}</strong></Link>, SHANI_2027[r.slug].short])} />
        <p className="mu-note">यह चंद्र राशि से है। अपनी चंद्र राशि और साढ़े साती की सही तारीखें <Link href="/tools/sade-sati/">साढ़े साती टूल</Link> में मुफ़्त देखें।</p>

        {RASHIS.map((r) => (
          <div key={r.slug} id={r.slug} style={{ scrollMarginTop: "1rem" }}>
            <h3 className="yr-h3">{r.name_hi} राशि पर शनि {YEAR}</h3>
            <p className="guide-p">{SHANI_2027[r.slug].text.replace(/^(हाँ।|हाँ, |नहीं। )\s*/, "")} <Link href={`/rashifal-2027/${r.slug}/`}>{r.name_hi} राशिफल {YEAR} →</Link></p>
          </div>
        ))}

        <h2 className="guide-h2">शनि के आसान उपाय</h2>
        <p className="guide-p">
          शनिवार की शाम पीपल के नीचे या शनि मंदिर में सरसों के तेल का दीया जलाएं, हनुमान चालीसा पढ़ें और किसी ज़रूरतमंद को काले तिल, उड़द या कंबल दें।
          सबसे बड़ा उपाय अपना व्यवहार है: काम में ईमानदारी रखें और अपने साथ काम करने वालों का हक़ न रोकें। डर दिखाकर महंगी पूजा बेचने वालों से बचें।
        </p>

        <AskShivanii hindiOnly hi="आपकी कुंडली में शनि कैसे हैं? सीधे पूछें।" topic={`शनि गोचर ${YEAR}`} />
        {faqs.length > 0 && <Faqs list={faqs} />}
        <YearLinks here={`/gochar-${YEAR}/shani/`} />
        <EbookPromo price={EBOOK_PRICE} />
      </div>
    </section>
  );
}
