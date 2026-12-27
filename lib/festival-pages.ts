/**
 * Per-festival SEO pages (/festivals/[slug]) — "करवा चौथ 2026 कब है" class
 * queries. Dates are NOT hand-typed: at build time each slug is matched
 * against the computed festival calendar (the same /v1/panchang/festivals
 * data the /festivals-<year> calendars use), and that day's auspicious choghadiya
 * slots are fetched for the "पूजा कब करें" section. The nightly deploy
 * keeps everything fresh without human edits.
 */
import type { FestivalItem } from "@/lib/api/types";
import { STRICT, bakeOr, buildPost, withDeadline } from "@/lib/build-api";

export interface FestivalPageDef {
  slug: string;
  /** substring matched against the API festival `name` (en) */
  match: string;
  hi: string;
  en: string;
  /** 2-3 sentence significance, Hindi */
  intro: string;
  /** what is traditionally done on the day, Hindi */
  vidhi: string;
}

export const FESTIVAL_PAGES: FestivalPageDef[] = [
  {
    slug: "krishna-janmashtami-2026",
    match: "Krishna Janmashtami",
    hi: "कृष्ण जन्माष्टमी",
    en: "Krishna Janmashtami 2026",
    intro:
      "भाद्रपद कृष्ण अष्टमी को भगवान श्रीकृष्ण का जन्मोत्सव मनाया जाता है। रोहिणी नक्षत्र से युक्त अष्टमी विशेष फलदायी मानी जाती है — व्रत, रात्रि-जागरण और मध्यरात्रि के जन्म-क्षण की पूजा इस पर्व का केंद्र हैं।",
    vidhi:
      "दिन भर व्रत, शाम को झांकी-श्रृंगार, मध्यरात्रि (निशीथ काल) में जन्मोत्सव — पंचामृत अभिषेक, माखन-मिश्री भोग और आरती। अगले दिन दही-हांडी की परम्परा है।",
  },
  {
    slug: "hartalika-teej-2026",
    match: "Hartalika Teej",
    hi: "हरतालिका तीज",
    en: "Hartalika Teej 2026",
    intro:
      "भाद्रपद शुक्ल तृतीया को हरतालिका तीज मनाई जाती है — माता पार्वती की शिव-प्राप्ति की तपस्या का पर्व। सुहागिनें पति की दीर्घायु और कुंवारी कन्याएं उत्तम वर की कामना से निर्जला व्रत रखती हैं।",
    vidhi:
      "निर्जला व्रत, बालू या मिट्टी से शिव-पार्वती-गणेश की प्रतिमा बनाकर पूजन, रात्रि-जागरण और कथा-श्रवण। अगले दिन पारण के बाद व्रत पूर्ण होता है।",
  },
  {
    slug: "ganesh-chaturthi-2026",
    match: "Ganesh Chaturthi",
    hi: "गणेश चतुर्थी",
    en: "Ganesh Chaturthi 2026",
    intro:
      "भाद्रपद शुक्ल चतुर्थी को गणपति बप्पा की स्थापना होती है — विघ्नहर्ता के जन्मदिवस का यह उत्सव 10 दिन चलकर अनंत चतुर्दशी के विसर्जन पर पूर्ण होता है।",
    vidhi:
      "शुभ मुहूर्त में गणेश-प्रतिमा की स्थापना, प्राण-प्रतिष्ठा, 21 दूर्वा व मोदक का भोग। परम्परा में इस दिन चंद्र-दर्शन टाला जाता है।",
  },
  {
    slug: "navratri-2026",
    match: "Sharadiya Navratri",
    hi: "शारदीय नवरात्रि",
    en: "Sharadiya Navratri 2026",
    intro:
      "आश्विन शुक्ल प्रतिपदा से नौ दिनों तक मां दुर्गा के नौ रूपों की उपासना — शारदीय नवरात्रि वर्ष की सबसे बड़ी देवी-आराधना है, जो विजयादशमी (दशहरा) पर पूर्ण होती है।",
    vidhi:
      "पहले दिन शुभ मुहूर्त में कलश-स्थापना (घट-स्थापना), नौ दिन व्रत-उपासना, अष्टमी-नवमी पर कन्या पूजन। कलश-स्थापना प्रतिपदा के शुभ चौघड़िया या अभिजीत मुहूर्त में सर्वोत्तम मानी जाती है।",
  },
  {
    slug: "dussehra-2026",
    // NOT "Dussehra": the API also names "Ganga Dussehra" (Jyeshtha, May/June) and
    // the first-hit matcher below picked that, so this page showed 25 May for
    // months. "Vijayadashami" only appears in the October entry.
    match: "Vijayadashami",
    hi: "दशहरा (विजयादशमी)",
    en: "Dussehra / Vijayadashami 2026",
    intro:
      "आश्विन शुक्ल दशमी — अधर्म पर धर्म की विजय का पर्व। श्रीराम की रावण पर और मां दुर्गा की महिषासुर पर विजय इसी दिन मानी जाती है। विजय मुहूर्त में शुरू किया काम विशेष सफल माना जाता है।",
    vidhi:
      "शस्त्र/उपकरण पूजन (आयुध पूजा), शमी वृक्ष पूजन, अपराजिता पूजा और रावण-दहन। दोपहर का 'विजय मुहूर्त' नए काम की शुरुआत के लिए वर्ष के श्रेष्ठ मुहूर्तों में गिना जाता है।",
  },
  {
    slug: "sharad-purnima-2026",
    match: "Sharad Purnima",
    hi: "शरद पूर्णिमा",
    en: "Sharad Purnima 2026",
    intro:
      "आश्विन पूर्णिमा — वर्ष की वह रात जब चंद्रमा सोलह कलाओं से पूर्ण होकर अमृत-वर्षा करता है, ऐसी मान्यता है। कोजागरी लक्ष्मी पूजन की रात भी यही है।",
    vidhi:
      "रात्रि में खीर बनाकर चांदनी में रखना और अगली सुबह प्रसाद रूप में ग्रहण करना; लक्ष्मी पूजन व रात्रि-जागरण (को जागर्ति = कौन जाग रहा है) की परम्परा।",
  },
  {
    slug: "karwa-chauth-2026",
    match: "Karwa Chauth",
    hi: "करवा चौथ",
    en: "Karwa Chauth 2026",
    intro:
      "कार्तिक कृष्ण चतुर्थी — सुहागिनों का सबसे बड़ा व्रत। पति की दीर्घायु की कामना से सूर्योदय से चंद्रोदय तक निर्जला व्रत रखा जाता है और चंद्र-दर्शन व अर्घ्य के बाद ही जल ग्रहण होता है।",
    vidhi:
      "भोर में सरगी, दिन भर निर्जला व्रत, शाम को करवा माता की कथा व पूजन, चंद्रोदय पर छलनी से चंद्र-दर्शन और अर्घ्य — फिर पति के हाथ से जल ग्रहण कर व्रत पूर्ण।",
  },
  {
    slug: "ahoi-ashtami-2026",
    match: "Ahoi Ashtami",
    hi: "अहोई अष्टमी",
    en: "Ahoi Ashtami 2026",
    intro:
      "कार्तिक कृष्ण अष्टमी — संतान की दीर्घायु और कल्याण के लिए माताओं का व्रत। अहोई माता का पूजन कर तारों को अर्घ्य देकर व्रत खोला जाता है।",
    vidhi:
      "दिन भर निर्जला/निराहार व्रत, दीवार या पट पर अहोई माता का चित्र, शाम को कथा-पूजन और तारों के दर्शन-अर्घ्य के बाद पारण।",
  },
  {
    slug: "dhanteras-2026",
    match: "Dhanteras",
    hi: "धनतेरस",
    en: "Dhanteras 2026",
    intro:
      "कार्तिक कृष्ण त्रयोदशी — दीपोत्सव का पहला दिन। धन्वंतरि जयंती और धन-समृद्धि के देवता कुबेर व माता लक्ष्मी का पूजन; इस दिन की खरीदारी (सोना, चांदी, बर्तन, वाहन) शुभ और स्थायी मानी जाती है।",
    vidhi:
      "संध्या में धन्वंतरि-कुबेर-लक्ष्मी पूजन, घर के द्वार पर यम-दीप, और प्रदोष काल में खरीदारी। खरीद का सर्वोत्तम समय शुभ चौघड़िया व प्रदोष काल का संगम माना जाता है।",
  },
  {
    slug: "diwali-2026",
    match: "Lakshmi Puja",
    hi: "दिवाली (दीपावली)",
    en: "Diwali 2026 — Lakshmi Puja",
    intro:
      "कार्तिक अमावस्या की रात — अंधकार पर प्रकाश की विजय का महापर्व। माता लक्ष्मी और गणेश जी का पूजन प्रदोष/निशीथ काल में, स्थिर लग्न में सर्वोत्तम माना जाता है।",
    vidhi:
      "संध्या में घर-द्वार दीपों से सजाना, प्रदोष काल में लक्ष्मी-गणेश पूजन (स्थिर लग्न — प्रायः वृषभ लग्न की संध्या — श्रेष्ठ), बही-खाता पूजन और पूरे घर में दीपदान।",
  },
  {
    slug: "govardhan-puja-2026",
    match: "Govardhan",
    hi: "गोवर्धन पूजा (अन्नकूट)",
    en: "Govardhan Puja 2026",
    intro:
      "कार्तिक शुक्ल प्रतिपदा — श्रीकृष्ण द्वारा गोवर्धन पर्वत उठाकर इंद्र का मान भंग करने की स्मृति। अन्नकूट में 56 भोग बनाकर गोवर्धन/गिरिराज जी को अर्पित किए जाते हैं।",
    vidhi:
      "गोबर से गोवर्धन जी की आकृति, अन्नकूट भोग, गौ-पूजन और परिक्रमा। पूजन प्रातः या प्रदोष काल के शुभ चौघड़िया में किया जाता है।",
  },
  {
    slug: "bhai-dooj-2026",
    match: "Bhai Dooj",
    hi: "भाई दूज",
    en: "Bhai Dooj 2026",
    intro:
      "कार्तिक शुक्ल द्वितीया — भाई-बहन के स्नेह का पर्व। यम-यमुना की कथा से जुड़ा यह दिन बहन के घर भोजन और तिलक की परम्परा रखता है।",
    vidhi:
      "बहन भाई को तिलक कर आरती उतारती है, भाई उपहार व रक्षा का वचन देता है। तिलक दोपहर के शुभ चौघड़िया/अपराह्न काल में श्रेष्ठ माना जाता है।",
  },
  {
    slug: "chhath-puja-2026",
    match: "Chhath",
    hi: "छठ पूजा",
    en: "Chhath Puja 2026",
    intro:
      "कार्तिक शुक्ल षष्ठी — सूर्योपासना का महापर्व, जिसमें छठी मैया और सूर्यदेव की आराधना होती है। नहाय-खाय से शुरू होकर उषा अर्घ्य तक चार दिन का कठोर व्रत।",
    vidhi:
      "नहाय-खाय → खरना → संध्या अर्घ्य (षष्ठी की शाम, डूबते सूर्य को) → उषा अर्घ्य (सप्तमी की भोर, उगते सूर्य को) — जल में खड़े होकर ठेकुआ-फल के सूप से अर्घ्य।",
  },
  {
    slug: "dev-deepawali-2026",
    match: "Dev Deepawali",
    hi: "देव दीपावली (कार्तिक पूर्णिमा)",
    en: "Dev Deepawali 2026 — Kartik Purnima",
    intro:
      "कार्तिक पूर्णिमा — देवताओं की दिवाली। त्रिपुरासुर पर शिव की विजय के उपलक्ष्य में काशी के घाटों पर लाखों दीप जलते हैं; गंगा-स्नान और दीपदान का विशेष पुण्य माना जाता है।",
    vidhi:
      "प्रातः पवित्र नदी-स्नान, संध्या (प्रदोष काल) में नदी/मंदिर में दीपदान, सत्यनारायण कथा और तुलसी विवाह की समाप्ति से जुड़ी परम्पराएं।",
  },
];

export function festivalPageBySlug(slug: string): FestivalPageDef | undefined {
  return FESTIVAL_PAGES.find((f) => f.slug === slug);
}

// ── Build-time data ───────────────────────────────────────────────────────────

export interface FestivalComputed {
  date: string | null; // YYYY-MM-DD; null = API unreachable at build
  weekday: string | null;
  /** that day's auspicious choghadiya slots (day periods only) */
  shubhSlots: { name: string; start: string; end: string; quality: string }[];
  abhijit: { start: string; end: string } | null;
  /** the same festival in the following year */
  next: string | null;
}

const REF = { lat: 28.6139, lon: 77.209, tz: 5.5 }; // Delhi reference, stated on page

/** The festival data for one request, or null when the build could not get it (the page then says "date
 *  unavailable"). The nightly (strict) build throws instead, so a missing month never replaces a complete
 *  page. buildPost refuses test-mode (sample) answers: sample data must never ship as real dates. */
async function apiPost(path: string, body: unknown): Promise<Record<string, unknown> | null> {
  try {
    return await withDeadline(buildPost<Record<string, unknown>>(path, body));
  } catch (e) {
    if (STRICT) throw e;
    console.warn(`[bake] festivals ${path}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

const _years = new Map<number, Promise<FestivalItem[]>>();

/**
 * Every festival the API lists for a year: twelve monthly calls, made ONCE per build process and shared by the
 * 14 /festivals/* pages and the year's calendar /festivals-<year> (each used to run its own twelve-call loop, ~180 slow calls a
 * build on a single-process API). A missing month throws under the nightly strict build; any other build
 * skips the month and says so.
 */
export function festivalYear(year: number): Promise<FestivalItem[]> {
  let made = _years.get(year);
  if (!made) {
    made = bakeOr(
      `festival calendar ${year}`,
      async () => {
        const seen = new Set<string>();
        const all: FestivalItem[] = [];
        for (let m = 1; m <= 12; m++) {
          try {
            const data = await buildPost<{ festivals?: FestivalItem[] }>("/v1/panchang/festivals", {
              dob: `${year}-${String(m).padStart(2, "0")}-01`, tob: "12:00", ...REF,
            });
            for (const f of data.festivals ?? []) {
              const key = `${f.date}|${f.name}`;
              if (f.date?.startsWith(String(year)) && !seen.has(key)) {
                seen.add(key);
                all.push(f);
              }
            }
          } catch (e) {
            if (STRICT) throw e;
            console.warn(`[bake] festivals ${year} month ${m}: ${e instanceof Error ? e.message : String(e)} (month skipped)`);
          }
        }
        return all;
      },
      [] as FestivalItem[],
    );
    _years.set(year, made);
  }
  return made;
}

/** The festival's date in a year, or null when the year's list has none (or could not be fetched). */
export async function festivalDate(def: FestivalPageDef, year: number): Promise<string | null> {
  return (await festivalYear(year)).find((f) => f.name.includes(def.match))?.date ?? null;
}

export async function computeFestival(def: FestivalPageDef): Promise<FestivalComputed> {
  const matches = (await festivalYear(2026)).filter((f) => f.name.includes(def.match));
  const hit = matches[0];
  const next = await festivalDate(def, 2027);
  if (!hit) return { date: null, weekday: null, shubhSlots: [], abhijit: null, next };
  // Guard against the Ganga-Dussehra class of bug: if one match string hits
  // festivals on different dates, the first (earliest) one wins silently and the
  // page can show the wrong day. Make that loud in the build log.
  const distinctDates = [...new Set(matches.map((m) => m.date))];
  if (distinctDates.length > 1) {
    console.warn(
      `[festival-pages] AMBIGUOUS match "${def.match}" for ${def.slug}: ${matches
        .map((m) => `${m.date} ${m.name}`)
        .join(" | ")} — using ${hit.date}. Tighten the match string.`,
    );
  }

  const day = await apiPost("/v1/muhurta/full", { date: hit.date, ...REF });
  const chog = (day?.choghadiya as { type: string; name: string; quality: string; start: string; end: string }[] | undefined) ?? [];
  const abhijit = (day?.abhijit as { start: string; end: string } | undefined) ?? null;
  return {
    date: hit.date,
    weekday: (day?.vara as string | undefined) ?? null,
    shubhSlots: chog
      .filter((p) => p.type === "day" && (p.quality === "Excellent" || p.quality === "Good"))
      .map((p) => ({ name: p.name, start: p.start, end: p.end, quality: p.quality })),
    abhijit,
    next,
  };
}
