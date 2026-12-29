/**
 * The vrats that come every fortnight or month, one page a year: /vrat/ekadashi-2027/ and its sisters. The Ekadashi
 * days come from the festival list of the API; the others from the same rule the API follows, read off the year's sky
 * (lib/sky-year.ts): Pradosh where the evening holds Trayodashi longest, Sankashti where the Moon rises in Chaturthi,
 * Vinayaka where midday holds it, Purnima and Amavasya by the sunrise.
 */
import { BAKE_DATE } from "@/lib/build-api";
import { FESTIVAL_PAGES, festivalDate, festivalYear, lunarDays, type LunarDay } from "@/lib/festival-pages";
import { addDaysIso, fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import {
  clockHi, dateOf, fullOrNewDay, kaalSpan, overlap, paranaOf, skyYear, spanHi, vaishnavaDay,
  type Kaal, type SkyYear, type TithiSpan,
} from "@/lib/sky-year";

export interface VratPage {
  key: "ekadashi" | "purnima" | "amavasya" | "pradosh-vrat" | "sankashti-chaturthi";
  year: number; slug: string;
  hi: string; en: string;
  /** "the next", agreeing with `hi` */
  nextHi: string;
  intro: string; how: string;
  heads: string[];
  faqs: { q: string; a: string }[];
}

const DEFS: Omit<VratPage, "year" | "slug">[] = [
  {
    key: "ekadashi", hi: "एकादशी व्रत", en: "Ekadashi", nextHi: "अगला",
    heads: ["तारीख", "एकादशी", "तिथि", "व्रत खोलने का समय"],
    intro: "हर महीने दो एकादशी आती हैं, एक शुक्ल पक्ष की और एक कृष्ण पक्ष की। यह भगवान विष्णु का व्रत है और हर एकादशी का अपना नाम और अपनी कथा है। निर्जला, देवशयनी और देवउठनी एकादशी सबसे बड़ी मानी जाती हैं।",
    how: "एकादशी के सूर्योदय से अगले दिन पारण तक अनाज और चावल नहीं खाए जाते। लोग अपनी सेहत के हिसाब से निर्जला, सिर्फ़ पानी पर या फलाहार पर व्रत रखते हैं। अगली सुबह पूजा के बाद द्वादशी तिथि में व्रत खोला जाता है। इसी समय को पारण कहते हैं।",
    faqs: [
      { q: "एकादशी में क्या खा सकते हैं?", a: "फल, दूध, दही, मेवे, साबूदाना, कुट्टू या सिंघाड़े का आटा, आलू और सेंधा नमक। चावल, गेहूं, दाल, प्याज़ और लहसुन नहीं खाए जाते।" },
      { q: "पारण का समय क्यों देखते हैं?", a: "व्रत द्वादशी तिथि में खोला जाता है, पर उसके पहले चौथाई हिस्से (हरि वासर) में नहीं। इसीलिए हर एकादशी के साथ पारण का समय अलग होता है।" },
      { q: "कभी-कभी एकादशी दो दिन क्यों होती है?", a: "गृहस्थ उस दिन व्रत रखते हैं जिस दिन सूर्योदय पर एकादशी हो। वैष्णव परंपरा (जैसे इस्कॉन) में एकादशी सूर्योदय से 96 मिनट पहले शुरू हो जानी चाहिए, वरना व्रत अगले दिन होता है। जहां दोनों दिन अलग हैं, वहां लिस्ट में लिखा है।" },
    ],
  },
  {
    key: "purnima", hi: "पूर्णिमा", en: "Purnima", nextHi: "अगली",
    heads: ["तारीख", "पूर्णिमा", "तिथि"],
    intro: "पूर्णिमा को चांद पूरा होता है। इस दिन सत्यनारायण की कथा, नदी में स्नान, दान और चांद को अर्घ्य देने की परंपरा है। होली, गुरु पूर्णिमा, रक्षाबंधन, शरद पूर्णिमा और देव दीपावली सब पूर्णिमा के ही त्योहार हैं।",
    how: "व्रत उस दिन रखा जाता है जिस दिन शाम को पूर्णिमा हो, और स्नान-दान उस दिन जिस दिन सूर्योदय पर पूर्णिमा हो। ज़्यादातर महीनों में दोनों एक ही दिन पड़ते हैं। जहां अलग हैं, लिस्ट में दोनों तारीखें लिखी हैं।",
    faqs: [
      { q: "पूर्णिमा का व्रत कैसे रखते हैं?", a: "सुबह स्नान के बाद संकल्प लेकर दिन भर फलाहार किया जाता है। शाम को सत्यनारायण की कथा या लक्ष्मी-नारायण की पूजा होती है और चांद को जल, दूध और चावल से अर्घ्य देकर व्रत खोला जाता है।" },
    ],
  },
  {
    key: "amavasya", hi: "अमावस्या", en: "Amavasya", nextHi: "अगली",
    heads: ["तारीख", "अमावस्या", "तिथि"],
    intro: "अमावस्या को चांद दिखाई नहीं देता। यह दिन पितरों का माना जाता है: तर्पण, दान और नदी में स्नान किया जाता है। सोमवार को पड़े तो सोमवती अमावस्या और शनिवार को पड़े तो शनि अमावस्या कहलाती है।",
    how: "सुबह स्नान के बाद पितरों को जल और तिल से तर्पण दिया जाता है और अन्न या कपड़ों का दान होता है। शाम को पीपल के नीचे दीया जलाने की परंपरा है। तर्पण उस दिन करते हैं जिस दिन दोपहर में अमावस्या हो, और स्नान-दान उस दिन जिस दिन सूर्योदय पर हो।",
    faqs: [
      { q: "अमावस्या पर क्या नहीं करना चाहिए?", a: "परंपरा में इस दिन शादी, गृह प्रवेश, नई गाड़ी या नए काम की शुरुआत नहीं की जाती। दिवाली इसका अपवाद है। रोज़ के काम करने में कोई रोक नहीं है।" },
    ],
  },
  {
    key: "pradosh-vrat", hi: "प्रदोष व्रत", en: "Pradosh Vrat", nextHi: "अगला",
    heads: ["तारीख", "प्रदोष", "पूजा का समय"],
    intro: "हर महीने की दोनों त्रयोदशी को भगवान शिव का प्रदोष व्रत रखा जाता है। जिस दिन का प्रदोष हो, उसी से उसका नाम बनता है: सोमवार को सोम प्रदोष, मंगलवार को भौम प्रदोष, शनिवार को शनि प्रदोष।",
    how: "दिन भर व्रत रखकर सूर्यास्त के बाद प्रदोष काल में शिव-पार्वती की पूजा होती है। शिवलिंग पर जल, दूध और बेलपत्र चढ़ाया जाता है और प्रदोष व्रत की कथा सुनी जाती है। पूजा के बाद या अगली सुबह व्रत खोला जाता है।",
    faqs: [
      { q: "प्रदोष काल कितनी देर का होता है?", a: "सूर्यास्त से लगभग ढाई घंटे तक। ठीक समय रात की लंबाई से बदलता है, इसलिए सर्दियों में थोड़ा लंबा और गर्मियों में थोड़ा छोटा होता है।" },
      { q: "कौन सा प्रदोष सबसे अच्छा माना जाता है?", a: "सोम प्रदोष और शनि प्रदोष का महत्व सबसे ज़्यादा माना जाता है। शनि प्रदोष संतान और शनि से जुड़ी परेशानियों के लिए रखा जाता है।" },
    ],
  },
  {
    key: "sankashti-chaturthi", hi: "संकष्टी चतुर्थी", en: "Sankashti Chaturthi", nextHi: "अगली",
    heads: ["तारीख", "चतुर्थी", "चांद निकलने का समय"],
    intro: "हर महीने की कृष्ण चतुर्थी को गणेश जी का संकष्टी चतुर्थी व्रत रखा जाता है। संकष्टी यानी संकट से छुटकारा। मंगलवार को पड़े तो इसे अंगारकी चतुर्थी कहते हैं और उसका महत्व सबसे ज़्यादा माना जाता है।",
    how: "दिन भर व्रत रखा जाता है, शाम को गणेश जी को दूर्वा और मोदक या तिल के लड्डू चढ़ाए जाते हैं। चांद निकलने पर अर्घ्य देकर व्रत खोला जाता है। इसलिए व्रत उसी दिन होता है जिस दिन चांद चतुर्थी तिथि में निकले।",
    faqs: [
      { q: "संकष्टी और विनायक चतुर्थी में क्या फ़र्क है?", a: "संकष्टी चतुर्थी कृष्ण पक्ष (पूर्णिमा के बाद) में आती है और चांद देखकर खुलती है। विनायक चतुर्थी शुक्ल पक्ष (अमावस्या के बाद) में आती है और उसकी पूजा दोपहर में होती है। विनायक चतुर्थी पर चांद नहीं देखा जाता।" },
    ],
  },
];

const YEARS = [2027];
export const VRAT_PAGES: VratPage[] = YEARS.flatMap((year) => DEFS.map((d) => ({ ...d, year, slug: `${d.key}-${year}` })));
export const vratPageBySlug = (slug: string) => VRAT_PAGES.find((p) => p.slug === slug);
const BAKE_YEAR = Number(BAKE_DATE.slice(0, 4));
export const movedTo = (p: VratPage) => (p.year < BAKE_YEAR ? VRAT_PAGES.find((o) => o.key === p.key && o.year === p.year + 1) : undefined);
export const liveVratPages = VRAT_PAGES.filter((p) => !movedTo(p));

// ── the days ────────────────────────────────────────────────────────────────────────────────────────────────

export interface VratRow {
  date: string;
  name: string;
  /** more about the day under its name */
  more?: string;
  /** the festival page of that day */
  href?: string;
  /** the last column: tithi, puja time, moonrise */
  time: string;
  parana?: string;
}
export interface VratYear { rows: VratRow[]; second?: { title: string; heads: string[]; rows: VratRow[] } }

/** Which of the 24 Ekadashis it is: Krishna and Shukla of each month, Purnimanta. */
const EKADASHI: Record<string, [string, string]> = {
  Chaitra: ["पापमोचनी", "कामदा"], Vaishakha: ["वरूथिनी", "मोहिनी"], Jyeshtha: ["अपरा", "निर्जला"], Ashadha: ["योगिनी", "देवशयनी"],
  Shravana: ["कामिका", "श्रावण पुत्रदा"], Bhadrapada: ["अजा", "परिवर्तिनी"], Ashwin: ["इंदिरा", "पापांकुशा"], Kartika: ["रमा", "देवउठनी"],
  Margashirsha: ["उत्पन्ना", "मोक्षदा"], Pausha: ["सफला", "पौष पुत्रदा"], Magha: ["षटतिला", "जया"], Phalguna: ["विजया", "आमलकी"],
};
const PRADOSH = ["रवि", "सोम", "भौम", "बुध", "गुरु", "शुक्र", "शनि"];

const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** The day of three around the tithi whose `kaal` it covers longest (the earlier one when both are full). */
function bestDay(sky: SkyYear, t: TithiSpan, kaal: Kaal): string {
  let best = { date: dateOf(t.start), ms: 0 };
  for (let k = 0; k < 3; k++) {
    const date = addDaysIso(dateOf(t.start), k), shared = overlap(kaalSpan(sky, date, kaal), t);
    if (shared && shared.end - shared.start > best.ms) best = { date, ms: shared.end - shared.start };
  }
  return best.date;
}

/** Sankashti: the first day the Moon rises inside Chaturthi, else the evening that holds it. */
function moonDay(sky: SkyYear, t: TithiSpan): string {
  for (let k = 0; k < 2; k++) {
    const date = addDaysIso(dateOf(t.start), k), rise = kaalSpan(sky, date, "moonrise");
    if (rise && t.start <= rise.start && rise.start < t.end) return date;
  }
  return bestDay(sky, t, "pradosh");
}

async function pagesOfYear(year: number): Promise<Map<string, { hi: string; href: string }[]>> {
  const map = new Map<string, { hi: string; href: string }[]>();
  for (const p of FESTIVAL_PAGES.filter((o) => o.year === year && o.def.special !== "pitru")) {
    const date = await festivalDate(p.def, year);
    if (date) map.set(date, [...(map.get(date) ?? []), { hi: p.def.hi.replace(/ \(.*\)$/, ""), href: `/festivals/${p.slug}/` }]);
  }
  return map;
}

export async function vratYear(page: VratPage): Promise<VratYear | null> {
  const { key, year } = page;
  const [sky, list, lunar, festivals] = await Promise.all([skyYear(year), festivalYear(year), lunarDays(year), pagesOfYear(year)]);
  if (!sky || !lunar.size) return null;
  const inYear = (r: VratRow) => r.date.startsWith(String(year));
  /** the lunar month two days before: a Purnima or Amavasya that misses the sunrise would else be read in the next month */
  const monthOf = (date: string): LunarDay | undefined => lunar.get(addDaysIso(date, -2)) ?? lunar.get(date);
  const link = (date: string, only: RegExp) => festivals.get(date)?.find((f) => only.test(f.hi));
  const tithis = (n: number) => sky.tithis.filter((t) => t.n === n);
  const span = (t: TithiSpan) => spanHi(t, true);

  if (key === "ekadashi") {
    const dates = [...new Set(list.filter((f) => /Ekadashi/.test(f.name)).map((f) => f.date))].sort();
    const rows = dates.flatMap((date): VratRow[] => {
      const t = [...tithis(11), ...tithis(26)].find((x) => Math.abs(x.start - Date.parse(`${date}T00:00:00Z`)) < 40 * 3600_000 && x.end > sky.day(date)!.sunrise - 26 * 3600_000);
      const masa = lunar.get(date);
      if (!t || !masa) return [];
      const [krishna, shukla] = masa.masa_adhika ? ["परमा", "पद्मिनी"] : EKADASHI[masa.masa] ?? [];
      if (!krishna) throw new Error(`no Ekadashi name for the month ${masa.masa}`);
      const other = vaishnavaDay(sky, t), parana = paranaOf(sky, date), page = link(date, /एकादशी/);
      return [{
        date, name: `${t.n === 11 ? shukla : krishna} एकादशी`, href: page?.href,
        more: `${masa.masa_adhika ? "अधिक " : ""}${masa.masa_hi} ${t.n === 11 ? "शुक्ल" : "कृष्ण"}${other && other !== date ? `; वैष्णव: ${fmtHiShort(other)}` : ""}`,
        time: span(t), parana: parana ? `${fmtHiShort(addDaysIso(date, 1))}, ${spanHi(parana)}` : "",
      }];
    });
    return { rows: rows.filter(inYear) };
  }

  if (key === "purnima" || key === "amavasya") {
    const full = key === "purnima";
    const rows = tithis(full ? 15 : 30).flatMap((t): VratRow[] => {
      const d = fullOrNewDay(sky, t, full ? 0.65 : 0.7), masa = d && monthOf(d.date);
      if (!d || !masa) return [];
      const page = [d.date, d.eve].flatMap((x) => (x ? festivals.get(x) ?? [] : [])).find((f) => (full ? /पूर्णिमा|दीपावली|रक्षाबंधन|हनुमान|होली/ : /अमावस्या|दिवाली|वट सावित्री/).test(f.hi));
      const names = [
        ...(!full && weekday(d.date) === 1 ? ["सोमवती अमावस्या"] : []), ...(!full && weekday(d.date) === 6 ? ["शनि अमावस्या"] : []),
        ...(page ? [page.hi] : []),
      ];
      return [{
        date: d.date, name: `${masa.masa_adhika ? "अधिक " : ""}${masa.masa_hi} ${full ? "पूर्णिमा" : "अमावस्या"}`, href: page?.href,
        more: [...names, ...(d.eve ? [`${full ? "व्रत" : "पितरों का तर्पण"}: ${fmtHiShort(d.eve)}; स्नान-दान: ${fmtHiShort(d.date)}`] : [])].join("; ") || undefined,
        time: span(t),
      }];
    });
    return { rows: rows.filter(inYear) };
  }

  if (key === "pradosh-vrat") {
    const rows = [...tithis(13), ...tithis(28)].map((t): VratRow => {
      const date = bestDay(sky, t, "pradosh"), when = overlap(kaalSpan(sky, date, "pradosh"), t), masa = lunar.get(date), page = link(date, /धनतेरस/);
      return {
        date, name: `${PRADOSH[weekday(date)]} प्रदोष`, href: page?.href,
        more: masa ? `${masa.masa_adhika ? "अधिक " : ""}${masa.masa_hi} ${t.n === 13 ? "शुक्ल" : "कृष्ण"} पक्ष${page ? `; ${page.hi}` : ""}` : undefined,
        time: when ? spanHi(when) : "",
      };
    }).sort((a, b) => a.date.localeCompare(b.date));
    return { rows: rows.filter(inYear) };
  }

  const sankashti = tithis(19).map((t): VratRow => {
    const date = moonDay(sky, t), rise = kaalSpan(sky, date, "moonrise"), masa = lunar.get(date), page = link(date, /करवा/);
    const names = [...(weekday(date) === 2 ? ["अंगारकी चतुर्थी"] : []), ...(masa?.masa === "Magha" ? ["सकट चौथ (तिलकुटा)"] : []), ...(page ? [page.hi] : [])];
    return { date, name: `${masa?.masa_adhika ? "अधिक " : ""}${masa?.masa_hi ?? ""} संकष्टी चतुर्थी`, href: page?.href, more: names.join("; ") || undefined, time: rise ? clockHi(rise.start) : "" };
  });
  const vinayaka = tithis(4).map((t): VratRow => {
    const date = bestDay(sky, t, "madhyahna"), when = overlap(kaalSpan(sky, date, "madhyahna"), t), masa = lunar.get(date), page = link(date, /गणेश/);
    const names = [...(masa?.masa === "Magha" ? ["गणेश जयंती"] : []), ...(page ? [page.hi] : [])];
    return { date, name: `${masa?.masa_adhika ? "अधिक " : ""}${masa?.masa_hi ?? ""} विनायक चतुर्थी`, href: page?.href, more: names.join("; ") || undefined, time: when ? spanHi(when) : "" };
  });
  return {
    rows: sankashti.filter(inYear),
    second: { title: `विनायक चतुर्थी ${year} की तारीखें`, heads: ["तारीख", "चतुर्थी", "पूजा का समय (दोपहर)"], rows: vinayaka.filter(inYear) },
  };
}

/** The first day of the list that is not over yet. */
export const nextOf = (rows: VratRow[]): number => rows.findIndex((r) => r.date >= BAKE_DATE);
export const fullHi = (d: string) => `${fmtHi(d)}, ${weekdayHi(d)}`;
