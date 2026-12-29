/**
 * Year-dated muhurta SEO pages (/muhurta/[slug]) — the page catalog plus the
 * build-time fetcher that pulls REAL computed dates from the GrahaAPI generic
 * finder (POST /v1/muhurta/find, textbook panchang rules, 60-day range cap).
 *
 * These pages are honest by design: they carry generic panchang-based dates
 * (nakshatra + tithi + choghadiya for Delhi sunrise) and say so, with the
 * ₹51 personal tool as the "checked against YOUR chart" upgrade. The deploy
 * workflow rebuilds every night so the lists never go stale.
 *
 * Each page is scoped to one calendar year (`year`), not a rolling window —
 * fetchMuhurtaDates(purpose, year) bounds its query to [today, Dec 31 of
 * `year`] (or the full Jan 1 – Dec 31 span for a future year). This is what
 * keeps a "2026" page and a "2027" page from ever showing the same rows:
 * their date windows never overlap. Added 2026-09-05 (8 more "-2027" pages,
 * ahead of the October search-demand shift).
 *
 * How a year ends: from mid-December (kharmas) the page of the running year often
 * has no date left. It then says so and shows the next year's first dates (`isOver`).
 * From the first build of the new year it sends visitors and Google on to the next
 * year's page (`movedTo`) and leaves the sitemap and every list (`livePages`).
 * Before each October, add the pages of the year after.
 */
import { BAKE_DATE, STRICT, bakeOr, buildPost } from "@/lib/build-api";
import { MONTHS_HI, addDaysIso } from "@/lib/hi-date";
import { daysHi, openDates, type ClosedSpan, type FinderDate } from "@/lib/muhurta-days";
import { KHARMAS_SPANS } from "@/lib/panchang-words";

export interface MuhurtaPageDef {
  slug: string;
  purpose: string; // API purpose value
  year: number; // calendar year this page's date window is scoped to
  hiTitle: string; // H1
  enTitle: string; // <title>
  title?: string; // <title> in the words people type, when the usual one (muhurtaTitle) does not hold them
  hiHook: string; // one-line hook under the H1
  description: string; // meta description
  faqs: { q: string; a: string }[];
}

export const MUHURTA_PAGES: MuhurtaPageDef[] = [
  {
    slug: "vahan-muhurat-2026",
    purpose: "vehicle_purchase",
    year: 2026,
    hiTitle: "वाहन खरीदने का शुभ मुहूर्त 2026",
    enTitle: "Vehicle Purchase Muhurat 2026 — Shubh Dates for Car & Bike",
    hiHook: "गाड़ी या बाइक की डिलीवरी के लिए शुभ दिन, और हर दिन का सबसे अच्छा समय।",
    description:
      "Shubh muhurat 2026 for buying a car or bike: real computed auspicious dates (nakshatra + tithi checked) with each day's good choghadiya hours. Updated every night.",
    faqs: [
      {
        q: "वाहन खरीदने के लिए कौन से नक्षत्र शुभ माने जाते हैं?",
        a: "परम्परा में अश्विनी, रोहिणी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, स्वाति, श्रवण और धनिष्ठा वाहन के लिए शुभ माने जाते हैं। इस लिस्ट की हर तारीख इन्हीं में से किसी एक नक्षत्र में पड़ती है।",
      },
      {
        q: "क्या डिलीवरी राहु काल में ले सकते हैं?",
        a: "परम्परा के अनुसार नहीं — शुभ तारीख पर भी राहु काल टालें। इसीलिए हर तारीख के साथ उस दिन के शुभ चौघड़िया समय दिए गए हैं — डिलीवरी उन्हीं में लेना बेस्ट है।",
      },
      {
        q: "क्या ये तारीखें मेरी कुंडली के अनुसार भी शुभ होंगी?",
        a: "ये तारीखें सामान्य पंचांग-नियमों (नक्षत्र, तिथि, चौघड़िया) से हैं — सबके लिए एक जैसी। कौन-सा दिन आपके लिए सबसे शुभ है, यह आपके जन्म-नक्षत्र और कुंडली पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "griha-pravesh-muhurat-2026",
    purpose: "griha_pravesh",
    year: 2026,
    hiTitle: "गृह प्रवेश मुहूर्त 2026",
    enTitle: "Griha Pravesh Muhurat 2026 — Auspicious Dates for Housewarming",
    hiHook: "नए घर में प्रवेश के लिए नक्षत्र-तिथि से जांचे शुभ दिन — हर दिन के शुभ समय सहित।",
    description:
      "Griha Pravesh muhurat 2026: computed auspicious housewarming dates (nakshatra + tithi screened) with each day's good hours. Astronomical calculation, updated every night.",
    faqs: [
      {
        q: "गृह प्रवेश के लिए कौन से महीने बेस्ट माने जाते हैं?",
        a: "माघ, फाल्गुन, वैशाख और ज्येष्ठ परम्परागत रूप से बेस्ट माने जाते हैं; चातुर्मास (देवशयनी से देवउठनी एकादशी) अक्सर टाला जाता है। ऊपर की लिस्ट में हर महीने की जांची हुई तारीखें हैं।",
      },
      {
        q: "गृह प्रवेश के दिन क्या करना चाहिए?",
        a: "शुभ समय (लिस्ट में दिए चौघड़िया) में कलश और मंगल-प्रतीकों के साथ प्रवेश, गणेश पूजन, नवग्रह शांति और वास्तु पूजन की परम्परा है। पहली रात घर में रहना शुभ माना जाता है।",
      },
      {
        q: "क्या ये तारीखें मेरे परिवार की कुंडली से भी मेल खाएंगी?",
        a: "यह लिस्ट सामान्य पंचांग-जांच से है। घर के मुखिया के लिए कौन-सा दिन सबसे शुभ है, यह उनके जन्म-नक्षत्र पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "vivah-muhurat-2026",
    purpose: "marriage",
    year: 2026,
    hiTitle: "विवाह मुहूर्त 2026",
    enTitle: "Vivah (Marriage) Muhurat 2026 — Shubh Wedding Dates",
    hiHook: "शादी की तारीख तय करने से पहले — नक्षत्र-तिथि से जांचे हुए शुभ विवाह-दिन।",
    description:
      "Vivah muhurat 2026: computed shubh wedding dates (nakshatra + tithi screened, Lahiri ayanamsa) with each day's good hours. Updated every night.",
    faqs: [
      {
        q: "विवाह के लिए कौन से महीने शुभ माने जाते हैं?",
        a: "मार्गशीर्ष, माघ, फाल्गुन, वैशाख और ज्येष्ठ बेस्ट माने जाते हैं; आषाढ़ देवशयनी एकादशी तक ही। चातुर्मास, पौष और अधिक मास अक्सर टाले जाते हैं।",
      },
      {
        q: "क्या सिर्फ तारीख देखना काफी है?",
        a: "नहीं — विवाह में वर और वधू दोनों की कुंडली भी देखी जाती है, ताकि दिन दोनों के लिए शुभ हो। यह लिस्ट पंचांग-लेवल की है; दोनों कुंडलियों से common शुभ तारीखें निकालने के लिए शुभ मुहूर्त टूल में विवाह ऑप्शन चुनें।",
      },
      {
        q: "ये तारीखें किस कैलकुलेशन से निकली हैं?",
        a: "हर तारीख ग्रहों के असली कैलकुलेशन (लाहिरी अयनांश) से जांची गई है — विवाह-योग्य नक्षत्र और शुभ तिथि दोनों जिनमें मिलें वही दिन लिस्ट में है, उस दिन के शुभ चौघड़िया समय के साथ।",
      },
    ],
  },
  {
    slug: "property-muhurat-2026",
    purpose: "property_purchase",
    year: 2026,
    hiTitle: "संपत्ति और भूमि खरीदने का शुभ मुहूर्त 2026",
    enTitle: "Property Purchase Muhurat 2026 — Shubh Dates for Land & Home",
    hiHook: "प्लॉट, फ्लैट या ज़मीन की रजिस्ट्री के लिए जांचे हुए शुभ दिन।",
    description:
      "Property and land purchase muhurat 2026: computed auspicious registry dates (nakshatra + tithi screened) with good hours for each day. Updated every night.",
    faqs: [
      {
        q: "रजिस्ट्री और गृह प्रवेश का मुहूर्त अलग-अलग क्यों?",
        a: "संपत्ति खरीद (रजिस्ट्री/बयाना) का कारक मंगल-से जुड़ी परम्परा से देखा जाता है, जबकि गृह प्रवेश का मुहूर्त अलग नियमों से। दोनों के लिए अलग लिस्ट हैं — गृह प्रवेश की तारीखें उसके अपने पेज पर देखें।",
      },
      {
        q: "क्या बयाना (token) भी शुभ दिन पर देना चाहिए?",
        a: "परम्परा में हां — पहला लेन-देन ही शुरुआत माना जाता है। बयाना, एग्रीमेंट और रजिस्ट्री — जो भी पहला ठोस कदम हो, उसे लिस्ट के शुभ दिनों के शुभ समय में करना उत्तम है।",
      },
      {
        q: "क्या ये तारीखें मेरी कुंडली से जांची गई हैं?",
        a: "नहीं — यह सामान्य पंचांग-लिस्ट है। कौन-सा दिन आपके लिए सबसे शुभ है, यह आपके जन्म-नक्षत्र और कुंडली पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "business-muhurat-2026",
    purpose: "business",
    year: 2026,
    hiTitle: "व्यापार शुरू करने का शुभ मुहूर्त 2026",
    enTitle: "Business Opening Muhurat 2026 — Shubh Dates for New Ventures",
    hiHook: "दुकान, कंपनी या नए काम की शुरुआत के लिए जांचे हुए शुभ दिन।",
    description:
      "Business opening muhurat 2026: computed auspicious dates for launching a shop, company or venture — nakshatra + tithi screened, with each day's good hours.",
    faqs: [
      {
        q: "व्यापार शुरू करने के लिए कौन से नक्षत्र शुभ हैं?",
        a: "रोहिणी, मृगशिरा, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, उत्तराषाढ़ा, श्रवण, धनिष्ठा और रेवती व्यापार के लिए शुभ माने जाते हैं, और पुष्य को ख़ास जगह दी जाती है। इस लिस्ट की हर तारीख इन्हीं में से किसी एक नक्षत्र में पड़ती है।",
      },
      {
        q: "उद्घाटन किस समय करें?",
        a: "शुभ तारीख पर भी समय मायने रखता है — हर तारीख के साथ उस दिन के शुभ/अमृत चौघड़िया दिए गए हैं; उद्घाटन, पहली बिक्री या खाता-पूजन उन्हीं में करें। राहु काल हमेशा टालें।",
      },
      {
        q: "क्या पार्टनरशिप में दोनों की कुंडली देखनी चाहिए?",
        a: "उत्तम यही है। यह लिस्ट सामान्य पंचांग-जांच से है; अपनी कुंडली से (और साझेदार की भी) जांची तारीखों के लिए शुभ मुहूर्त टूल देखें।",
      },
    ],
  },
  {
    slug: "naamkaran-muhurat-2026",
    purpose: "naamkaran",
    year: 2026,
    hiTitle: "नामकरण संस्कार मुहूर्त 2026",
    enTitle: "Naamkaran Muhurat 2026 — Auspicious Naming Ceremony Dates",
    hiHook: "शिशु के नामकरण संस्कार के लिए नक्षत्र-तिथि से जांचे शुभ दिन।",
    description:
      "Naamkaran (naming ceremony) muhurat 2026: computed auspicious dates with each day's good hours — nakshatra and tithi screened astronomically.",
    faqs: [
      {
        q: "नामकरण कब किया जाता है?",
        a: "परम्परा में जन्म के 11वें या 12वें दिन, अन्यथा किसी भी शुभ दिन। ऊपर की लिस्ट से अपनी सुविधा का शुभ दिन चुनें — उस दिन के शुभ समय साथ दिए हैं।",
      },
      {
        q: "नाम का पहला अक्षर कैसे चुनें?",
        a: "शिशु के जन्म-नक्षत्र के चरण से शुभ अक्षर निकलता है। हमारी मुफ़्त बाल कुंडली जन्म की डिटेल से नाम का अक्षर बताती है — लिंक इसी पेज पर नीचे है।",
      },
      {
        q: "क्या ये तारीखें सभी शिशुओं के लिए एक जैसी हैं?",
        a: "हां — यह सामान्य पंचांग-लिस्ट है। शिशु के लिए कौन-सा दिन सबसे शुभ है, यह उसके जन्म-नक्षत्र पर भी डिपेंड करता है। शुभ मुहूर्त टूल में शिशु की जन्म-तिथि डालें: सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
];

MUHURTA_PAGES.push(
  {
    slug: "yatra-muhurat-2026",
    purpose: "travel",
    year: 2026,
    hiTitle: "यात्रा का शुभ मुहूर्त 2026",
    enTitle: "Yatra (Travel) Muhurat 2026 — Auspicious Journey Dates",
    hiHook: "लंबी यात्रा, विदेश-प्रस्थान या तीर्थ के लिए नक्षत्र-तिथि से जांचे शुभ दिन।",
    description:
      "Yatra muhurat 2026: computed auspicious travel and journey dates (nakshatra + tithi screened) with each day's good hours. Updated every night.",
    faqs: [
      {
        q: "यात्रा के लिए कौन-से नक्षत्र शुभ माने जाते हैं?",
        a: "अश्विनी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, स्वाति, श्रवण, धनिष्ठा और रेवती यात्रा के लिए शुभ माने जाते हैं। इस लिस्ट की हर तारीख इन्हीं में से किसी एक नक्षत्र में पड़ती है।",
      },
      {
        q: "क्या दिशा-शूल भी देखना चाहिए?",
        a: "हां — परम्परा में वार के अनुसार कुछ दिशाओं की यात्रा टाली जाती है (जैसे सोमवार-शनिवार को पूर्व, रविवार-शुक्रवार को पश्चिम)। यह लिस्ट तारीख-लेवल की है; निकलने का समय उस दिन के शुभ चौघड़िया में रखें और राहु काल हमेशा टालें।",
      },
      {
        q: "क्या ये तारीखें मेरी कुंडली से जांची गई हैं?",
        a: "नहीं — यह सामान्य पंचांग-लिस्ट है, सबके लिए एक जैसी। कौन-सा दिन आपके लिए सबसे शुभ है, यह आपके जन्म-नक्षत्र पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "vidyarambh-muhurat-2026",
    purpose: "education",
    year: 2026,
    hiTitle: "विद्यारंभ मुहूर्त 2026",
    enTitle: "Vidyarambh Muhurat 2026 — Auspicious Dates to Begin Education",
    hiHook: "बच्चे की पढ़ाई की शुरुआत, अक्षर सीखना या नए course के लिए जांचे शुभ दिन।",
    description:
      "Vidyarambh muhurat 2026: computed auspicious dates for beginning education, akshar-arambh or a new course — nakshatra and tithi screened astronomically.",
    faqs: [
      {
        q: "विद्यारंभ के लिए कौन-से नक्षत्र बेस्ट हैं?",
        a: "अश्विनी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण और रेवती विद्यारंभ के लिए शुभ माने जाते हैं। बसंत पंचमी परम्परा में बेस्ट दिन है, पर पूरे साल शुभ दिन मिलते हैं — लिस्ट ऊपर है।",
      },
      {
        q: "विद्यारंभ किस उम्र और किस समय करें?",
        a: "परम्परा में अक्षर सीखना अक्सर 3-5 साल की आयु में होता है। दिन के शुभ चौघड़िया (अमृत/शुभ/लाभ) में, सरस्वती वंदना के साथ शुरुआत उत्तम मानी जाती है — हर तारीख के शुभ समय साथ दिए हैं।",
      },
      {
        q: "क्या बड़ों के नए course/परीक्षा-तैयारी के लिए भी यही तारीखें चलेंगी?",
        a: "हां — विद्यारंभ का नियम किसी भी विद्या की शुरुआत पर लागू होता है: नया course, coaching, संगीत-वाद्य, यहां तक कि नई skill भी। पर्सनल (कुंडली-आधारित) तारीख के लिए शुभ मुहूर्त टूल में शिक्षा ऑप्शन चुनें।",
      },
    ],
  },
);

// 2027 — the full calendar year, added ahead of the October search-demand
// shift (couples/families planning a 2027 wedding or griha pravesh start
// searching months in advance). Same eight purposes, same FAQ substance
// (the classical rules don't change year to year) — only the year and the
// framing change; the date TABLE is what's actually different, since its
// window (Jan 1 – Dec 31, 2027) never overlaps the "-2026" pages' window.
MUHURTA_PAGES.push(
  {
    slug: "vahan-muhurat-2027",
    purpose: "vehicle_purchase",
    year: 2027,
    hiTitle: "वाहन, गाड़ी या बाइक लेने का शुभ मुहूर्त 2027",
    enTitle: "Vehicle Purchase Muhurat 2027 — Shubh Dates for Car & Bike",
    title: "वाहन, गाड़ी, बाइक लेने का शुभ मुहूर्त 2027 — Gadi Lene Ka Muhurat",
    hiHook: "नई गाड़ी या बाइक खरीदने, डिलीवरी लेने और घर लाने के लिए 2027 के शुभ दिन, और हर दिन का सबसे अच्छा समय।",
    description:
      "Shubh muhurat 2027 for buying a car or bike: full-year computed auspicious dates (nakshatra + tithi checked) with each day's good choghadiya hours. Updated every night.",
    faqs: [
      {
        q: "वाहन खरीदने के लिए कौन से नक्षत्र शुभ माने जाते हैं?",
        a: "परम्परा में अश्विनी, रोहिणी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, स्वाति, श्रवण और धनिष्ठा वाहन के लिए शुभ माने जाते हैं। 2027 की हर तारीख इन्हीं में से किसी एक नक्षत्र में पड़ती है।",
      },
      {
        q: "शोरूम से नई गाड़ी या बाइक घर कब लाएं?",
        a: "डिलीवरी लेना और गाड़ी घर लाना, दोनों एक ही शुभ दिन के शुभ समय में करें। ऊपर के कार्डों में वह समय दिया है जब शोरूम आम तौर पर खुले होते हैं; उस दिन के बाकी शुभ समय नीचे महीने की लिस्ट में हैं।",
      },
      {
        q: "क्या डिलीवरी राहु काल में ले सकते हैं?",
        a: "परम्परा के अनुसार नहीं — शुभ तारीख पर भी राहु काल टालें। इसीलिए हर तारीख के साथ उस दिन के शुभ चौघड़िया समय दिए गए हैं — डिलीवरी उन्हीं में लेना बेस्ट है।",
      },
      {
        q: "क्या ये तारीखें मेरी कुंडली के अनुसार भी शुभ होंगी?",
        a: "ये तारीखें सामान्य पंचांग-नियमों (नक्षत्र, तिथि, चौघड़िया) से हैं — सबके लिए एक जैसी। कौन-सा दिन आपके लिए सबसे शुभ है, यह आपके जन्म-नक्षत्र और कुंडली पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "griha-pravesh-muhurat-2027",
    purpose: "griha_pravesh",
    year: 2027,
    hiTitle: "गृह प्रवेश मुहूर्त 2027",
    enTitle: "Griha Pravesh Muhurat 2027 — Auspicious Dates for Housewarming",
    hiHook: "2027 में नए घर में प्रवेश के लिए नक्षत्र-तिथि से जांचे शुभ दिन — साल भर की लिस्ट, हर दिन के शुभ समय सहित।",
    description:
      "Griha Pravesh muhurat 2027: full-year computed auspicious housewarming dates (nakshatra + tithi screened) with each day's good hours. Astronomical calculation, updated every night.",
    faqs: [
      {
        q: "गृह प्रवेश के लिए कौन से महीने बेस्ट माने जाते हैं?",
        a: "माघ, फाल्गुन, वैशाख और ज्येष्ठ परम्परागत रूप से बेस्ट माने जाते हैं; चातुर्मास (देवशयनी से देवउठनी एकादशी) अक्सर टाला जाता है। ऊपर 2027 के हर महीने की जांची हुई तारीखें हैं।",
      },
      {
        q: "गृह प्रवेश के दिन क्या करना चाहिए?",
        a: "शुभ समय (लिस्ट में दिए चौघड़िया) में कलश और मंगल-प्रतीकों के साथ प्रवेश, गणेश पूजन, नवग्रह शांति और वास्तु पूजन की परम्परा है। पहली रात घर में रहना शुभ माना जाता है।",
      },
      {
        q: "क्या ये तारीखें मेरे परिवार की कुंडली से भी मेल खाएंगी?",
        a: "यह लिस्ट सामान्य पंचांग-जांच से है। घर के मुखिया के लिए कौन-सा दिन सबसे शुभ है, यह उनके जन्म-नक्षत्र पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "vivah-muhurat-2027",
    purpose: "marriage",
    year: 2027,
    hiTitle: "विवाह मुहूर्त 2027",
    enTitle: "Vivah (Marriage) Muhurat 2027 — Shubh Wedding Dates",
    hiHook: "2027 की शादी की तारीख तय करने से पहले — नक्षत्र-तिथि से जांचे हुए साल भर के शुभ विवाह-दिन।",
    description:
      "Vivah muhurat 2027: full-year computed shubh wedding dates (nakshatra + tithi screened, Lahiri ayanamsa) with each day's good hours. Updated every night.",
    faqs: [
      {
        q: "विवाह के लिए कौन से महीने शुभ माने जाते हैं?",
        a: "मार्गशीर्ष, माघ, फाल्गुन, वैशाख और ज्येष्ठ बेस्ट माने जाते हैं; आषाढ़ देवशयनी एकादशी तक ही। चातुर्मास, पौष और अधिक मास अक्सर टाले जाते हैं — 2027 में भी यही नियम लागू है।",
      },
      {
        q: "क्या सिर्फ तारीख देखना काफी है?",
        a: "नहीं — विवाह में वर और वधू दोनों की कुंडली भी देखी जाती है, ताकि दिन दोनों के लिए शुभ हो। यह लिस्ट पंचांग-लेवल की है; दोनों कुंडलियों से common शुभ तारीखें निकालने के लिए शुभ मुहूर्त टूल में विवाह ऑप्शन चुनें।",
      },
      {
        q: "क्या इतनी जल्दी 2027 की तारीखें निकल सकती हैं?",
        a: "हां — पंचांग का कैलकुलेशन ग्रहों की असली स्थिति से है (लाहिरी अयनांश), किसी छपे कैलेंडर पर टिका नहीं। इसलिए 2027 की पूरी साल की तारीखें अभी से उतनी ही सही हैं जितनी नज़दीकी महीने की।",
      },
    ],
  },
  {
    slug: "property-muhurat-2027",
    purpose: "property_purchase",
    year: 2027,
    hiTitle: "जमीन, प्लॉट या मकान खरीदने का शुभ मुहूर्त 2027",
    enTitle: "Property Purchase Muhurat 2027 — Shubh Dates for Land & Home",
    title: "जमीन, प्लॉट खरीदने का शुभ मुहूर्त 2027 — Plot Registry Muhurat",
    hiHook: "भूमि, प्लॉट, फ्लैट या घर की रजिस्ट्री और बयाने के लिए 2027 के शुभ दिन, और हर दिन का सबसे अच्छा समय।",
    description:
      "Property and land purchase muhurat 2027: full-year computed auspicious registry dates (nakshatra + tithi screened) with good hours for each day. Updated every night.",
    faqs: [
      {
        q: "प्लॉट या जमीन की रजिस्ट्री के लिए कौन से नक्षत्र शुभ हैं?",
        a: "रोहिणी, मृगशिरा, उत्तर फाल्गुनी, हस्त, चित्रा, अनुराधा, उत्तराषाढ़ा, श्रवण, उत्तर भाद्रपद और रेवती। 2027 की हर तारीख इन्हीं में से किसी एक नक्षत्र में पड़ती है। रजिस्ट्री का समय पहले से बुक करना हो तो तारीख के साथ दिया शुभ समय देखकर बुक करें।",
      },
      {
        q: "रजिस्ट्री और गृह प्रवेश का मुहूर्त अलग-अलग क्यों?",
        a: "संपत्ति खरीद (रजिस्ट्री/बयाना) का कारक मंगल-से जुड़ी परम्परा से देखा जाता है, जबकि गृह प्रवेश का मुहूर्त अलग नियमों से। दोनों के लिए अलग लिस्ट हैं — गृह प्रवेश की तारीखें उसके अपने पेज पर देखें।",
      },
      {
        q: "क्या बयाना (token) भी शुभ दिन पर देना चाहिए?",
        a: "परम्परा में हां — पहला लेन-देन ही शुरुआत माना जाता है। बयाना, एग्रीमेंट और रजिस्ट्री — जो भी पहला ठोस कदम हो, उसे लिस्ट के शुभ दिनों के शुभ समय में करना उत्तम है।",
      },
      {
        q: "क्या ये तारीखें मेरी कुंडली से जांची गई हैं?",
        a: "नहीं — यह सामान्य पंचांग-लिस्ट है। कौन-सा दिन आपके लिए सबसे शुभ है, यह आपके जन्म-नक्षत्र और कुंडली पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "business-muhurat-2027",
    purpose: "business",
    year: 2027,
    hiTitle: "व्यापार शुरू करने का शुभ मुहूर्त 2027",
    enTitle: "Business Opening Muhurat 2027 — Shubh Dates for New Ventures",
    hiHook: "2027 में दुकान, कंपनी या नए काम की शुरुआत के लिए जांचे हुए साल भर के शुभ दिन।",
    description:
      "Business opening muhurat 2027: full-year computed auspicious dates for launching a shop, company or venture — nakshatra + tithi screened, with each day's good hours.",
    faqs: [
      {
        q: "व्यापार शुरू करने के लिए कौन से नक्षत्र शुभ हैं?",
        a: "रोहिणी, मृगशिरा, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, उत्तराषाढ़ा, श्रवण, धनिष्ठा और रेवती व्यापार के लिए शुभ माने जाते हैं, और पुष्य को ख़ास जगह दी जाती है। 2027 की हर तारीख इन्हीं में से किसी एक नक्षत्र में पड़ती है।",
      },
      {
        q: "उद्घाटन किस समय करें?",
        a: "शुभ तारीख पर भी समय मायने रखता है — हर तारीख के साथ उस दिन के शुभ/अमृत चौघड़िया दिए गए हैं; उद्घाटन, पहली बिक्री या खाता-पूजन उन्हीं में करें। राहु काल हमेशा टालें।",
      },
      {
        q: "क्या पार्टनरशिप में दोनों की कुंडली देखनी चाहिए?",
        a: "उत्तम यही है। यह लिस्ट सामान्य पंचांग-जांच से है; अपनी कुंडली से (और साझेदार की भी) जांची तारीखों के लिए शुभ मुहूर्त टूल देखें।",
      },
    ],
  },
  {
    slug: "naamkaran-muhurat-2027",
    purpose: "naamkaran",
    year: 2027,
    hiTitle: "नामकरण संस्कार मुहूर्त 2027",
    enTitle: "Naamkaran Muhurat 2027 — Auspicious Naming Ceremony Dates",
    hiHook: "2027 में शिशु के नामकरण संस्कार के लिए नक्षत्र-तिथि से जांचे साल भर के शुभ दिन।",
    description:
      "Naamkaran (naming ceremony) muhurat 2027: full-year computed auspicious dates with each day's good hours — nakshatra and tithi screened astronomically.",
    faqs: [
      {
        q: "नामकरण कब किया जाता है?",
        a: "परम्परा में जन्म के 11वें या 12वें दिन, अन्यथा किसी भी शुभ दिन। ऊपर की लिस्ट से अपनी सुविधा का शुभ दिन चुनें — उस दिन के शुभ समय साथ दिए हैं।",
      },
      {
        q: "नाम का पहला अक्षर कैसे चुनें?",
        a: "शिशु के जन्म-नक्षत्र के चरण से शुभ अक्षर निकलता है। हमारी मुफ़्त बाल कुंडली जन्म की डिटेल से नाम का अक्षर बताती है — लिंक इसी पेज पर नीचे है।",
      },
      {
        q: "क्या ये तारीखें सभी शिशुओं के लिए एक जैसी हैं?",
        a: "हां — यह सामान्य पंचांग-लिस्ट है। शिशु के लिए कौन-सा दिन सबसे शुभ है, यह उसके जन्म-नक्षत्र पर भी डिपेंड करता है। शुभ मुहूर्त टूल में शिशु की जन्म-तिथि डालें: सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "yatra-muhurat-2027",
    purpose: "travel",
    year: 2027,
    hiTitle: "यात्रा का शुभ मुहूर्त 2027",
    enTitle: "Yatra (Travel) Muhurat 2027 — Auspicious Journey Dates",
    hiHook: "2027 में लंबी यात्रा, विदेश-प्रस्थान या तीर्थ के लिए नक्षत्र-तिथि से जांचे साल भर के शुभ दिन।",
    description:
      "Yatra muhurat 2027: full-year computed auspicious travel and journey dates (nakshatra + tithi screened) with each day's good hours. Updated every night.",
    faqs: [
      {
        q: "यात्रा के लिए कौन-से नक्षत्र शुभ माने जाते हैं?",
        a: "अश्विनी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, स्वाति, श्रवण, धनिष्ठा और रेवती यात्रा के लिए शुभ माने जाते हैं। 2027 की हर तारीख इन्हीं में से किसी एक नक्षत्र में पड़ती है।",
      },
      {
        q: "क्या दिशा-शूल भी देखना चाहिए?",
        a: "हां — परम्परा में वार के अनुसार कुछ दिशाओं की यात्रा टाली जाती है (जैसे सोमवार-शनिवार को पूर्व, रविवार-शुक्रवार को पश्चिम)। यह लिस्ट तारीख-लेवल की है; निकलने का समय उस दिन के शुभ चौघड़िया में रखें और राहु काल हमेशा टालें।",
      },
      {
        q: "क्या ये तारीखें मेरी कुंडली से जांची गई हैं?",
        a: "नहीं — यह सामान्य पंचांग-लिस्ट है, सबके लिए एक जैसी। कौन-सा दिन आपके लिए सबसे शुभ है, यह आपके जन्म-नक्षत्र पर भी डिपेंड करता है। शुभ मुहूर्त टूल में अपनी जन्म-तिथि डालें: आपकी सबसे शुभ तारीख मुफ़्त दिखेगी।",
      },
    ],
  },
  {
    slug: "vidyarambh-muhurat-2027",
    purpose: "education",
    year: 2027,
    hiTitle: "विद्यारंभ मुहूर्त 2027",
    enTitle: "Vidyarambh Muhurat 2027 — Auspicious Dates to Begin Education",
    hiHook: "2027 में बच्चे की पढ़ाई की शुरुआत, अक्षर सीखना या नए course के लिए जांचे साल भर के शुभ दिन।",
    description:
      "Vidyarambh muhurat 2027: full-year computed auspicious dates for beginning education, akshar-arambh or a new course — nakshatra and tithi screened astronomically.",
    faqs: [
      {
        q: "विद्यारंभ के लिए कौन-से नक्षत्र बेस्ट हैं?",
        a: "अश्विनी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण और रेवती विद्यारंभ के लिए शुभ माने जाते हैं। बसंत पंचमी परम्परा में बेस्ट दिन है, पर 2027 में भी पूरे साल शुभ दिन मिलते हैं — लिस्ट ऊपर है।",
      },
      {
        q: "विद्यारंभ किस उम्र और किस समय करें?",
        a: "परम्परा में अक्षर सीखना अक्सर 3-5 साल की आयु में होता है। दिन के शुभ चौघड़िया (अमृत/शुभ/लाभ) में, सरस्वती वंदना के साथ शुरुआत उत्तम मानी जाती है — हर तारीख के शुभ समय साथ दिए हैं।",
      },
      {
        q: "क्या बड़ों के नए course/परीक्षा-तैयारी के लिए भी यही तारीखें चलेंगी?",
        a: "हां — विद्यारंभ का नियम किसी भी विद्या की शुरुआत पर लागू होता है: नया course, coaching, संगीत-वाद्य, यहां तक कि नई skill भी। पर्सनल (कुंडली-आधारित) तारीख के लिए शुभ मुहूर्त टूल में शिक्षा ऑप्शन चुनें।",
      },
    ],
  },
);

export function muhurtaPageBySlug(slug: string): MuhurtaPageDef | undefined {
  return MUHURTA_PAGES.find((p) => p.slug === slug);
}

const BAKE_YEAR = Number(BAKE_DATE.slice(0, 4));
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The same purpose, one year later. */
export function nextYearPageOf(def: MuhurtaPageDef): MuhurtaPageDef | undefined {
  return MUHURTA_PAGES.find((p) => p.purpose === def.purpose && p.year === def.year + 1);
}

/** Where a page of a finished year sends its visitors: the next year's page. */
export function movedTo(def: MuhurtaPageDef): MuhurtaPageDef | undefined {
  return def.year < BAKE_YEAR ? nextYearPageOf(def) : undefined;
}

/** The pages worth linking to: a finished year's page only sends its visitors on. */
export const livePages = MUHURTA_PAGES.filter((p) => !movedTo(p));

// ── One page per month ────────────────────────────────────────────────────────
// Search Console (Nov 2026): a third of the muhurta searches it names ask for one month ("gadi lene ka shubh
// muhurat december 2026"), and the year page answers them from place 8 to 10. The works people ask for that way get
// a page for the running month and the five after it. A finished month's page sends its visitors on to the year's.
// Griha pravesh is left out: few of its dates agree with the published lists, and Shivanii has to look at them first.
const MONTH_PURPOSES = new Set(["marriage", "vehicle_purchase", "property_purchase", "business"]);
const MONTHS_AHEAD = 6;
const FIRST_MONTH_PAGE_YEAR = 2027;

export interface MonthPage {
  def: MuhurtaPageDef;
  month: number; // 1-12
  slug: string; // "january"
  key: string; // "2027-01"
  over: boolean;
}

const BAKE_MONTH = BAKE_YEAR * 12 + Number(BAKE_DATE.slice(5, 7)) - 1;

export const monthPages: MonthPage[] = MUHURTA_PAGES.filter((p) => MONTH_PURPOSES.has(p.purpose) && p.year >= FIRST_MONTH_PAGE_YEAR).flatMap((def) =>
  Array.from({ length: 12 }, (_, m) => ({
    def,
    month: m + 1,
    slug: MONTHS_EN[m].toLowerCase(),
    key: `${def.year}-${String(m + 1).padStart(2, "0")}`,
    over: def.year * 12 + m < BAKE_MONTH,
  })).filter((p) => p.def.year * 12 + p.month - 1 < BAKE_MONTH + MONTHS_AHEAD),
);

export const liveMonthPages = monthPages.filter((p) => !p.over);

export function monthPageHref(p: MonthPage): string {
  return `/muhurta/${p.def.slug}/${p.slug}/`;
}

/** The month's own words. The searches that name a month are typed in Latin letters ("gadi lene ka shubh muhurat
 *  november 2026"), so the title opens with that phrase and the heading says it in Hindi. */
export const MONTH_COPY: Record<string, { heading: string; work: string; short: string; latin: string; title: string }> = {
  marriage: {
    heading: "शादी-विवाह का शुभ मुहूर्त", work: "शादी", short: "शादी-विवाह",
    latin: "Vivah, Shadi Ka Shubh Muhurat", title: "शादी के शुभ दिन",
  },
  vehicle_purchase: {
    heading: "गाड़ी या बाइक लेने का शुभ मुहूर्त", work: "गाड़ी या बाइक लेने", short: "गाड़ी-बाइक",
    latin: "Gadi, Bike Lene Ka Shubh Muhurat", title: "गाड़ी-बाइक लेने के शुभ दिन",
  },
  property_purchase: {
    heading: "प्लॉट, ज़मीन या मकान ख़रीदने का शुभ मुहूर्त", work: "प्लॉट, ज़मीन या मकान ख़रीदने", short: "ज़मीन-मकान",
    latin: "Plot Kharidne Ka Shubh Muhurat", title: "ज़मीन, मकान, रजिस्ट्री के शुभ दिन",
  },
  business: {
    heading: "दुकान या नया काम शुरू करने का शुभ मुहूर्त", work: "दुकान या नया काम शुरू करने", short: "दुकान-व्यापार",
    latin: "Dukan Kholne Ka Shubh Muhurat", title: "दुकान, ऑफ़िस, नए काम के शुभ दिन",
  },
};

/** "फ़रवरी 2027" */
export const monthNameHi = (p: MonthPage) => `${MONTHS_HI[p.month - 1]} ${p.def.year}`;
/** "February 2027" */
export const monthNameEn = (p: MonthPage) => `${MONTHS_EN[p.month - 1]} ${p.def.year}`;

export function monthTitle(p: MonthPage): string {
  const c = MONTH_COPY[p.def.purpose];
  return `${c.latin} ${monthNameEn(p)} — ${c.title}`;
}

export function monthDescription(p: MonthPage, dates: { date: string }[]): string {
  const c = MONTH_COPY[p.def.purpose];
  return dates.length > 0
    ? `${monthNameHi(p)} में ${c.work} के शुभ दिन: ${daysHi(dates)}। हर दिन का सही समय, राहु काल हटाकर।`
    : `${monthNameHi(p)} में ${c.work} की कोई शुभ तारीख नहीं बची। अगली शुभ तारीखें और हर दिन का सही समय यहां देखें।`;
}

// ── Search wording ────────────────────────────────────────────────────────────
// Search Console (Oct 2026): most muhurta clicks come from Hinglish, month-specific queries —
// "gadi lene ka shubh muhurat october 2026", "bike lene ka shubh muhurat" — while these pages were titled
// and described in English ("Vehicle Purchase Muhurat"). The Hindi heading keeps the exact phrase that
// already ranks; the romanised phrase people type, and the Latin month names, are added after it.
export const PURPOSE_COPY: Record<string, { hi: string; roman: string; en: string }> = {
  vehicle_purchase: { hi: "गाड़ी या बाइक लेने का शुभ मुहूर्त", roman: "Gadi Lene Ka Shubh Muhurat", en: "vehicle purchase muhurat" },
  griha_pravesh: { hi: "गृह प्रवेश का शुभ मुहूर्त", roman: "Griha Pravesh Shubh Muhurat", en: "housewarming muhurat" },
  marriage: { hi: "शादी-विवाह का शुभ मुहूर्त", roman: "Vivah Muhurat, Shadi Ka Shubh Muhurat", en: "wedding dates" },
  property_purchase: { hi: "जमीन, प्लॉट या मकान खरीदने का शुभ मुहूर्त", roman: "Plot Kharidne Ka Muhurat", en: "property purchase muhurat" },
  business: { hi: "दुकान या व्यापार शुरू करने का शुभ मुहूर्त", roman: "Dukan Kholne Ka Muhurat", en: "business opening muhurat" },
  naamkaran: { hi: "नामकरण संस्कार का शुभ मुहूर्त", roman: "Naamkaran Muhurat", en: "naming ceremony muhurat" },
  travel: { hi: "यात्रा का शुभ मुहूर्त", roman: "Yatra Muhurat", en: "travel muhurat" },
  education: { hi: "विद्यारंभ का शुभ मुहूर्त", roman: "Vidyarambh Muhurat", en: "education start muhurat" },
};

export { MONTHS_HI };

const monthOf = (d: string) => Number(d.split("-")[1]) - 1;

/** "अक्टूबर" or "अक्टूबर–दिसंबर" — the months the list actually covers. */
export function monthRangeHi(dates: { date: string }[]): string {
  const first = MONTHS_HI[monthOf(dates[0].date)];
  const last = MONTHS_HI[monthOf(dates[dates.length - 1].date)];
  return first === last ? first : `${first}–${last}`;
}

/** "November–December 2026" — the Latin month names people type next to the year. */
export function monthRangeEn(dates: { date: string }[]): string {
  const first = MONTHS_EN[monthOf(dates[0].date)];
  const last = MONTHS_EN[monthOf(dates[dates.length - 1].date)];
  const year = dates[0].date.slice(0, 4);
  return first === last ? `${first} ${year}` : `${first}–${last} ${year}`;
}

/** <title>: the Hindi heading people already find, then the Hinglish phrase they type. The year is repeated
 *  in the Hinglish half when the Hindi half is short enough to leave room, so a -2026 and a -2027 page
 *  do not look identical to a year-less query. */
export function muhurtaTitle(def: MuhurtaPageDef): string {
  if (def.title) return def.title;
  const roman = PURPOSE_COPY[def.purpose]?.roman ?? def.enTitle.split(" — ")[0];
  return `${def.hiTitle} — ${roman}${def.hiTitle.length <= 34 ? ` ${def.year}` : ""}`;
}

/** Meta description built from the dates this page really lists (so it names the right months), ending in
 *  the Latin month names. `next` = the next year's dates the page shows once its own are over. Falls back to
 *  the hand-written English one if the finder returned nothing. */
export function muhurtaDescription(def: MuhurtaPageDef, dates: { date: string }[], next: { date: string }[] = []): string {
  const copy = PURPOSE_COPY[def.purpose];
  if (copy && dates.length === 0 && next.length > 0) {
    const [y, m, d] = next[0].date.split("-").map(Number);
    const head = `${copy.hi}: ${def.year} की तारीखें पूरी हो चुकी हैं, अगली शुभ तारीख ${d} ${MONTHS_HI[m - 1]} ${y}। हर दिन का शुभ समय भी देखें।`;
    const full = `${head} ${copy.roman.split(", ").pop()} ${MONTHS_EN[m - 1]} ${y}.`;
    return full.length <= 158 ? full : head;
  }
  if (!copy || dates.length === 0) return def.description;
  // The next dates themselves, then the city: what a person compares in the search result. Whole months only.
  const months = [...Map.groupBy(dates, (d) => d.date.slice(0, 7)).values()].map(daysHi);
  const withDates = [2, 1].map((n) => `${copy.hi} ${def.year}: ${months.slice(0, n).join("; ")}${months.length > n ? " और आगे की तारीखें" : ""}। हर दिन का शुभ समय, अपने शहर के हिसाब से।`)
    .find((t) => t.length <= 158);
  if (withDates) return withDates;
  const head = `${copy.hi} ${def.year}: ${monthRangeHi(dates)} के शुभ दिन — नक्षत्र, तिथि, चौघड़िया सहित।`;
  const full = `${head} ${copy.roman}, ${monthRangeEn(dates)}.`;
  return full.length <= 158 ? full : `${head} ${monthRangeEn(dates)}.`;
}

// ── Build-time date fetching ──────────────────────────────────────────────────

interface YearList {
  dates: FinderDate[];
  closed: ClosedSpan[];
}

/** Purposes whose generic list skips kharmas, holashtak and adhik maas (backend _KHARMAS_PURPOSES). */
export const KHARMAS_PURPOSES = new Set(["vehicle_purchase", "property_purchase", "business", "education", "marriage", "griha_pravesh"]);

// Delhi — the generic reference point; the page says so and points at the
// personal tool for city/chart-specific screening.
const REF = { lat: 28.6139, lon: 77.209, tz: 5.5 };

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Split [start, end] into ≤60-day windows (the finder's per-call range cap). */
function chunkRange(start: Date, end: Date): [string, string][] {
  const chunks: [string, string][] = [];
  let cur = start;
  while (cur <= end) {
    const chunkEnd = addDays(cur, 59) < end ? addDays(cur, 59) : end;
    chunks.push([isoDate(cur), isoDate(chunkEnd)]);
    cur = addDays(chunkEnd, 1);
  }
  return chunks;
}

const listCache = new Map<string, Promise<YearList>>();
/** Lists the build could not fetch, whole or in part: an empty one then means "not known", not "none left". */
const failedLists = new Set<string>();

/** True when the finder really answered that no date of this page's year is left. */
export function isOver(def: MuhurtaPageDef, dates: FinderDate[]): boolean {
  return dates.length === 0 && !failedLists.has(`${def.purpose}:${def.year}`);
}

/** One fetch per (purpose, year) per build process: generateMetadata (title/description name the real
 *  months) and the page body both need the dates, and the finder is a POST that Next does not dedupe. */
export function fetchMuhurtaYear(purpose: string, year: number): Promise<YearList> {
  const key = `${purpose}:${year}`;
  let p = listCache.get(key);
  if (!p) {
    // under the build's deadline and strict mode (lib/build-api.ts): a nightly build whose list would be
    // missing months fails instead of deploying a shorter list
    failedLists.delete(key);
    p = bakeOr(`muhurta ${purpose} ${year}`, () => fetchMuhurtaYearUncached(purpose, year), null).then((r) => {
      if (r === null) failedLists.add(key);
      if (failedLists.has(key)) listCache.delete(key); // a failed fetch must not stick for the life of a dev server
      return r ?? { dates: [], closed: [] };
    });
    listCache.set(key, p);
  }
  return p;
}

export async function fetchMuhurtaDates(purpose: string, year: number): Promise<FinderDate[]> {
  return (await fetchMuhurtaYear(purpose, year)).dates;
}

/** Scan ONE calendar year for auspicious dates — [max(today, Jan 1 of
 *  `year`), Dec 31 of `year`] (today = India's date for this build; the
 *  browser hides rows once their day has passed), chunked in ≤60-day
 *  windows. Bounding to the
 *  named year (not a rolling "next N months" window) is what keeps the
 *  "-2026" and "-2027" pages honest and non-overlapping: a "2026" page never
 *  shows a 2027 date, and vice versa. Returns [] once `year` has fully
 *  lapsed, or if the API is unreachable — the page then renders its
 *  explainer with an honest "list temporarily unavailable" note rather than
 *  failing the whole build. */
async function fetchMuhurtaYearUncached(purpose: string, year: number): Promise<YearList> {
  const [ty, tm, td] = BAKE_DATE.split("-").map(Number);
  const today = new Date(ty, tm - 1, td); // India's date for this build, as a local calendar date
  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  // today itself counts: the list is built just after midnight IST, and the page's "upcoming dates" block
  // and table must include the day it is being read on (the browser hides a row only once its day is past)
  const start = today > jan1 ? today : jan1;
  if (start > dec31) return { dates: [], closed: [] };
  const all: FinderDate[] = [];
  const blocked: ClosedSpan[] = [];
  for (const [from_date, to_date] of chunkRange(start, dec31)) {
    try {
      // test-mode (sample-chart) answers are refused by buildPost: they must never ship as real dates
      const data = await buildPost<{ auspicious_times?: FinderDate[]; blocked_periods?: ClosedSpan[] }>("/v1/muhurta/find", { from_date, to_date, purpose, ...REF });
      all.push(...(data.auspicious_times ?? []));
      for (const { kind, from, to } of data.blocked_periods ?? []) {
        const last = blocked.at(-1);
        if (last?.kind === kind && addDaysIso(last.to, 1) === from) last.to = to; // one stretch, cut by the 60-day windows
        else blocked.push({ kind, from, to });
      }
    } catch (e) {
      // the nightly (strict) build must not publish a list with a month missing; any other build keeps the
      // chunks that did succeed, and says so
      if (STRICT) throw e;
      failedLists.add(`${purpose}:${year}`);
      console.warn(`[bake] muhurta ${purpose} ${from_date}..${to_date}: ${e instanceof Error ? e.message : String(e)} (chunk skipped)`);
    }
  }
  const kharmas = KHARMAS_PURPOSES.has(purpose) ? KHARMAS_SPANS.map((k) => ({ kind: "kharmas", ...k })) : [];
  const closed = [...kharmas, ...blocked.filter((b) => !kharmas.some((k) => k.from <= b.from && b.to <= k.to))];
  return { dates: openDates(all, closed), closed };
}
