import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Divider from "@/components/Divider";
import EbookBuy from "@/components/EbookBuy";
import EbookFaq from "../EbookFaq";
import { EBOOK_PRICE, getRashifal2027, INSIDE, plain, RASHIFAL_2027, SHANI_2027 } from "@/lib/rashifal2027";
import css from "../ebook.module.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroshivanii.com";

interface Props { params: Promise<{ rashi: string }>; }

export const dynamicParams = false;
export function generateStaticParams() {
  return RASHIFAL_2027.map((b) => ({ rashi: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = getRashifal2027((await params).rashi);
  if (!b) return {};
  const title = `${b.nameHi} राशिफल 2027 — ${b.spoken} Rashifal 2027 PDF`;
  const description = `${b.nameHi} राशि के लिए 2027 कैसा रहेगा? करियर, धन, प्रेम, सेहत, साढ़े साती, 12 महीने का फल और शुभ तारीखें। ${b.pages} पेजों की हिंदी PDF, ₹${EBOOK_PRICE}।`;
  const url = `/rashifal-2027/${b.slug}/`;
  const image = { url: `/rashifal-2027/${b.slug}-og.jpg`, width: 1200, height: 630, alt: `${b.nameHi} राशिफल 2027 PDF के पेज` };
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** Text of our own books (lib/rashifal2027-data.ts): only <strong> and <em> inside. */
const Rich = ({ html, className }: { html: string; className?: string }) => <p className={className} dangerouslySetInnerHTML={{ __html: html }} />;

export default async function Page({ params }: Props) {
  const b = getRashifal2027((await params).rashi);
  if (!b) notFound();
  const url = `${SITE_URL}/rashifal-2027/${b.slug}/`;
  const others = RASHIFAL_2027.filter((x) => x.slug !== b.slug);

  const faqs = [
    { q: `${b.nameHi} राशि के लिए 2027 कैसा रहेगा?`, a: plain(b.overview[1]) },
    { q: `${b.nameHi} राशि के लिए 2027 का सबसे अच्छा समय कौन-सा है?`, a: plain(b.best[0]) },
    { q: `क्या ${b.nameHi} राशि पर 2027 में साढ़े साती या ढैया है?`, a: SHANI_2027[b.slug].text },
    { q: "पेमेंट के बाद PDF कैसे मिलेगी?", a: "पेमेंट होते ही इसी पेज पर “PDF डाउनलोड करें” बटन आ जाता है। बाद में इसी फ़ोन से यह पेज खोलेंगे, तब भी बटन मिलेगा। कोई दिक़्क़त हो, तो WhatsApp पर बताएं।" },
    { q: "क्या यह मेरी निजी कुंडली का फल है?", a: `नहीं। यह पूरी ${b.nameHi} राशि के लिए है। आपकी अपनी कुंडली में लग्न, दशा और ग्रहों की स्थिति से फल बदल सकता है।` },
    { q: "क्या पेमेंट वापस हो सकता है?", a: "नहीं, सभी पेमेंट अंतिम हैं। इसलिए खरीदने से पहले ऊपर दिए नमूना पेज देख लें।" },
  ];

  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: `${b.nameHi} राशिफल 2027 (PDF)`,
    alternateName: `${b.spoken} Rashifal 2027 PDF in Hindi`,
    description: plain(b.overview[0]),
    image: [`${SITE_URL}/rashifal-2027/${b.slug}-cover.webp`, `${SITE_URL}/rashifal-2027/${b.slug}-og.jpg`],
    sku: `rashifal-2027-${b.slug}`,
    category: "E-book",
    inLanguage: "hi",
    brand: { "@type": "Brand", name: "AstroShivanii" },
    offers: {
      "@type": "Offer", url, price: EBOOK_PRICE, priceCurrency: "INR", availability: "https://schema.org/InStock",
      seller: { "@id": `${SITE_URL}/#service` },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy", applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      },
      // a PDF: it opens as soon as the payment is through, and nothing is added for that
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "INR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
        },
      },
    },
  };

  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} />
      <div className="container devanagari" style={{ maxWidth: "960px" }}>
        <Breadcrumbs crumbs={[
          { name: "Home", nameHi: "होम", href: "/" },
          { name: "Rashifal 2027", nameHi: "राशिफल 2027", href: "/rashifal-2027/" },
          { name: b.spoken, nameHi: b.nameHi },
        ]} />

        <div className={css.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={css.cover} src={`/rashifal-2027/${b.slug}-cover.webp`} width={640} height={905} fetchPriority="high"
            alt={`${b.nameHi} राशिफल 2027 PDF का कवर`} />
          <div>
            <h1 className="section-heading">{b.nameHi} राशिफल 2027</h1>
            <p className={css.lead}>{b.opener}</p>
            <ul className={css.facts}>
              <li>{b.pages} पेज</li><li>आसान हिंदी</li><li>12 महीने अलग-अलग</li><li>{SHANI_2027[b.slug].short}</li>
            </ul>
            <p className={css.sure}>पक्का नहीं कि आपकी चंद्र राशि {b.nameHi} ही है? <Link href="/rashifal-2027/#meri-rashi">जन्म की तारीख से फ्री में जाँच लीजिए</Link></p>
            <EbookBuy slug={b.slug} nameHi={b.nameHi} spoken={b.spoken} />
          </div>
        </div>

        <article className="guide-article" style={{ maxWidth: "none" }}>
          <h2 className="guide-h2">अंदर के पेज देखें</h2>
          <div className={css.samples}>
            {([["cover", "कवर"], ["saar", "साल का सार"], ["mahina", "जनवरी का पेज"]] as const).map(([f, label]) => (
              <figure key={f}>
                <a href={`/rashifal-2027/${b.slug}-${f}.webp`} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={css.cover} src={`/rashifal-2027/${b.slug}-${f}.webp`} width={640} height={905} loading="lazy"
                    alt={`${b.nameHi} राशिफल 2027 PDF: ${label}`} />
                </a>
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>

          <h2 className="guide-h2">{b.nameHi} राशि के लिए 2027 कैसा रहेगा</h2>
          {b.overview.map((p) => <Rich key={p} className="guide-p" html={p} />)}

          <h2 className="guide-h2">करियर, धन, प्रेम और सेहत</h2>
          <div className={css.scores}>
            {b.scores.map((s) => (
              <div key={s.label} className={css.score}>
                <h3>{s.label}</h3>
                <span className={css.stars} role="img" aria-label={`5 में से ${s.n} सितारे`}>{"★".repeat(s.n)}<span className={css.off}>{"★".repeat(5 - s.n)}</span></span>
                <Rich html={s.text} />
              </div>
            ))}
          </div>

          <h2 className="guide-h2">साल का सबसे अच्छा समय</h2>
          <ul className="guide-p">{b.best.map((x) => <li key={x} dangerouslySetInnerHTML={{ __html: x }} />)}</ul>
          <h2 className="guide-h2">कब सँभलकर चलें</h2>
          <ul className="guide-p">{b.careful.map((x) => <li key={x} dangerouslySetInnerHTML={{ __html: x }} />)}</ul>

          <h2 className="guide-h2">पूरी PDF में और क्या है</h2>
          <div className={css.inside}>
            {INSIDE.map((x) => <div key={x.title}><h3>{x.title}</h3><p>{x.text}</p></div>)}
          </div>

          <EbookFaq faqs={faqs} />

          <Divider symbol="✦" />
          <h2 className="guide-h2">बाक़ी राशियों का राशिफल 2027</h2>
          <p className="guide-p" style={{ lineHeight: 2.1 }}>
            {others.map((x, i) => <span key={x.slug}>{i > 0 && " · "}<Link href={`/rashifal-2027/${x.slug}/`}>{x.nameHi} राशिफल 2027</Link></span>)}
          </p>
          <p className="guide-p" style={{ textAlign: "center" }}>
            अपनी चंद्र राशि पक्की नहीं पता? <Link href="/rashifal-2027/#meri-rashi">यहाँ जानिए</Link> · <Link href={`/rashifal/${b.slug}/`}>आज का {b.nameHi} राशिफल</Link> · <Link href="/readings/birth-chart/">अपनी निजी कुंडली दिखवाएं</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
