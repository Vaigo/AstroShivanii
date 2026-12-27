import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { READINGS, readingName, readingDesc } from "@/lib/readings";
import { truncateDescription } from "@/lib/seo";
import ReadingDetail from "./ReadingDetail";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroshivanii.com";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return READINGS.map((r) => ({ slug: r.slug }));
}

/** What a person who needs this reading types into Google, with the price. Our own names for the readings ("शिवानी जी से
 *  सीधे पूछें") are searched by nobody; they stay on the page. */
const SEARCH_TITLE: Record<string, (price: string) => string> = {
  "ask-one-question": (p) => `ज्योतिषी से सवाल पूछें ${p} — 24 घंटे में WhatsApp पर जवाब`,
  "birth-chart": (p) => `कुंडली की पूरी रिपोर्ट, हिंदी PDF ${p} — Kundli Report`,
  "marriage-matching": (p) => `कुंडली मिलान ज्योतिषी से ${p} — Marriage Matching`,
  "career-money": (p) => `नौकरी और धन का परामर्श ${p} — Career Astrology`,
  "live-consultation": (p) => `ज्योतिषी से फ़ोन पर बात, 30 मिनट ${p} — Live Consultation`,
  "annual-forecast": (p) => `वर्षफल, आने वाला साल महीने-दर-महीने ${p} — Varshphal`,
  "lal-kitab-remedies": (p) => `लाल किताब के उपाय आपकी कुंडली से ${p} — Lal Kitab Upay`,
  "kp-precision": (p) => `कब होगा? केपी ज्योतिष से समय ${p} — KP Astrology`,
  "bhrigu-nadi-deep": (p) => `भृगु नाड़ी ज्योतिष परामर्श ${p} — Bhrigu Nadi Reading`,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const reading = READINGS.find((r) => r.slug === slug);
  if (!reading) return {};
  const shortDesc = truncateDescription(readingDesc(slug, "hi"));
  const title = SEARCH_TITLE[slug]?.(`₹${reading.priceINR.toLocaleString("en-IN")}`) ?? readingName(slug, "hi");
  return {
    title,
    description: shortDesc,
    alternates: { canonical: `/readings/${slug}/` },
    openGraph: {
      title,
      description: shortDesc,
      // Page-level openGraph replaces the layout's wholesale in Next.js (no
      // deep merge), so images must be repeated here — see app/page.tsx.
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Astrologer Shivanii — Personal Vedic Astrology Readings" }],
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const reading = READINGS.find((r) => r.slug === slug);
  if (!reading) notFound();

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/readings/${slug}/#service`,
    serviceType: readingName(slug, "en"),
    name: readingName(slug, "en"),
    description: readingDesc(slug, "en"),
    url: `${SITE_URL}/readings/${slug}/`,
    provider: { "@type": "Person", name: "Shivanii", url: `${SITE_URL}/about/` },
    areaServed: "IN",
    availableLanguage: ["Hindi", "English"],
    offers: {
      "@type": "Offer",
      price: reading.priceINR,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/readings/${slug}/`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <ReadingDetail reading={reading} />
    </>
  );
}
