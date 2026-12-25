import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Divider from "@/components/Divider";
import EbookFaq from "./EbookFaq";
import { EBOOK_PRICE, INSIDE, RASHIFAL_2027, SHANI_2027, SKY_2027 } from "@/lib/rashifal2027";
import css from "./ebook.module.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroshivanii.com";
const TITLE = "राशिफल 2027 — Rashifal 2027 PDF, सभी 12 राशियां";
const DESC = `वार्षिक राशिफल 2027 हिंदी में: मेष से मीन तक हर राशि की अलग PDF। करियर, धन, प्रेम, सेहत, साढ़े साती, 12 महीने का फल और शुभ तारीखें। ₹${EBOOK_PRICE} में।`;
const OG = { url: "/rashifal-2027/mesh-og.jpg", width: 1200, height: 630, alt: "राशिफल 2027 की PDF ई-बुक के पन्ने" };

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/rashifal-2027/" },
  openGraph: { title: TITLE, description: DESC, url: "/rashifal-2027/", images: [OG] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG.url] },
};

const FAQS = [
  {
    q: "मुझे कौन-सी राशि की PDF लेनी चाहिए?",
    a: "अपनी चंद्र राशि की, यानी जन्म के समय चंद्रमा जिस राशि में था। अंग्रेज़ी तारीख़ वाली राशि (sun sign) अलग हो सकती है। पक्का न हो, तो हमारे निःशुल्क कुंडली टूल में जन्म-विवरण डालें; वहाँ आपकी चंद्र राशि लिखी मिलेगी।",
  },
  {
    q: "PDF कब और कैसे मिलेगी?",
    a: "भुगतान होते ही उसी पेज पर डाउनलोड बटन आ जाता है। PDF फ़ोन और कंप्यूटर दोनों पर खुलती है, और चाहें तो प्रिंट भी कर सकते हैं।",
  },
  {
    q: "किन राशियों पर 2027 में साढ़े साती है?",
    a: "शनि 2027 में ज़्यादातर मीन राशि में हैं, इसलिए कुंभ (आख़िरी चरण), मीन (बीच का चरण) और मेष (पहला चरण) पर साढ़े साती है। 3 जून से 20 अक्टूबर तक शनि मेष में रहेंगे, तब वृषभ को इसकी झलक मिलेगी। सिंह और धनु पर शनि की ढैया है।",
  },
  {
    q: "क्या यह मेरी निजी कुंडली का फल है?",
    a: "नहीं। यह पूरी राशि के लिए वार्षिक राशिफल है। आपकी अपनी कुंडली में लग्न, दशा और ग्रहों की स्थिति से फल बदल सकता है। निजी विश्लेषण के लिए शिवानी जी से कुंडली विश्लेषण बुक कर सकते हैं।",
  },
  {
    q: "क्या भुगतान वापस हो सकता है?",
    a: "नहीं, सभी भुगतान अंतिम हैं। इसलिए खरीदने से पहले पेज पर दिए नमूना पन्ने देख लें। PDF मिलने में कोई दिक़्क़त हो, तो WhatsApp पर बताएं।",
  },
];

export default function Page() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "राशिफल 2027 — 12 राशियों की PDF",
    itemListElement: RASHIFAL_2027.map((b, i) => ({
      "@type": "ListItem", position: i + 1, name: `${b.nameHi} राशिफल 2027`, url: `${SITE_URL}/rashifal-2027/${b.slug}/`,
    })),
  };
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(list) }} />
      <div className="container devanagari">
        <Breadcrumbs crumbs={[{ name: "Home", nameHi: "होम", href: "/" }, { name: "Rashifal 2027", nameHi: "राशिफल 2027" }]} />
        <h1 className="section-heading">राशिफल 2027 — सभी 12 राशियां</h1>
        <p className="section-heading-hi">अपनी राशि चुनें। पूरे साल का फल सरल हिंदी में, ₹{EBOOK_PRICE} की PDF में।</p>

        <div className={css.grid}>
          {RASHIFAL_2027.map((b, i) => (
            <Link key={b.slug} href={`/rashifal-2027/${b.slug}/`} className={css.card}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={css.cover} src={`/rashifal-2027/${b.slug}-cover.webp`} width={640} height={905}
                alt={`${b.nameHi} राशिफल 2027 PDF का कवर`} loading={i < 2 ? "eager" : "lazy"} />
              <h3>{b.nameHi} राशिफल 2027</h3>
              <p>{SHANI_2027[b.slug].short}</p>
              <span className={css.cardFoot}><span>₹{EBOOK_PRICE}</span><span aria-hidden="true">देखें →</span></span>
            </Link>
          ))}
        </div>

        <article className="guide-article">
          <h2 className="guide-h2">हर PDF में क्या है</h2>
          <div className={css.inside}>
            {INSIDE.map((x) => <div key={x.title}><h3>{x.title}</h3><p>{x.text}</p></div>)}
          </div>

          <h2 className="guide-h2">2027 में ग्रहों की बड़ी चाल</h2>
          <p className="guide-p">
            साल भर का फल इन्हीं बदलावों से बनता है। वही ग्रह हर राशि के अलग घर में पड़ता है, इसलिए एक ही तारीख़ किसी के लिए करियर की और किसी के लिए रिश्तों की होती है।
          </p>
          <table className={css.sky}>
            <tbody>{SKY_2027.map(([when, what]) => <tr key={when}><th scope="row">{when}</th><td>{what}</td></tr>)}</tbody>
          </table>

          <h2 className="guide-h2">साढ़े साती और ढैया 2027: किस राशि पर?</h2>
          <table className={css.sky}>
            <tbody>
              {RASHIFAL_2027.map((b) => (
                <tr key={b.slug}><th scope="row"><Link href={`/rashifal-2027/${b.slug}/`}>{b.nameHi}</Link></th><td>{SHANI_2027[b.slug].short}</td></tr>
              ))}
            </tbody>
          </table>

          <EbookFaq faqs={FAQS} />

          <Divider symbol="✦" />
          <p className="guide-p" style={{ textAlign: "center" }}>
            अपनी राशि नहीं पता? <Link href="/tools/kundli/">निःशुल्क कुंडली</Link> · रोज़ का फल: <Link href="/rashifal/">आज का राशिफल</Link> · निजी कुंडली: <Link href="/readings/birth-chart/">कुंडली विश्लेषण</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
