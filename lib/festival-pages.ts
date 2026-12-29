/**
 * The festival pages /festivals/<key>-<year>/ ("करवा चौथ 2027 कब है") and the festival list of a year. Nothing with a
 * date in it is typed by hand: the day comes from /v1/panchang/festivals (each festival on the day its own hour falls
 * in), the tithi and the puja hours from the year's sky over Delhi (lib/sky-year.ts), the words from lib/festivals.ts.
 *
 * How a year ends: from the first build of the new year a finished year's page sends visitors and Google on to the
 * new year's page (`movedTo`) and leaves the sitemap and the lists (`livePages`), as the muhurta pages do. Before
 * each October add the year after to YEARS.
 */
import type { FestivalItem } from "@/lib/api/types";
import { BAKE_DATE, STRICT, bakeOr, buildPost } from "@/lib/build-api";
import { FESTIVALS, type Festival } from "@/lib/festivals";
import { addDaysIso, fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { cityBySlug, type SeoCity } from "@/lib/seo-cities";
import {
  DELHI, abhijit, clockHi, dateOf, kaalSpan, momentHi, overlap, paranaOf, skyCall, skyYear, spanHi, tithiOn,
  type SkyYear, type Span, type TithiSpan,
} from "@/lib/sky-year";

/** The years that have pages. 2026 has only the festivals that had a page before 2027's were written. */
const YEARS = [2026, 2027];
const PAGES_2026 = new Set(["krishna-janmashtami", "hartalika-teej", "ganesh-chaturthi", "navratri", "dussehra", "sharad-purnima", "karwa-chauth", "ahoi-ashtami", "dhanteras", "diwali", "govardhan-puja", "bhai-dooj", "chhath-puja", "dev-deepawali"]);

export interface FestivalPage { def: Festival; year: number; slug: string }

export const FESTIVAL_PAGES: FestivalPage[] = YEARS.flatMap((year) =>
  FESTIVALS.filter((d) => year > 2026 || PAGES_2026.has(d.key)).map((def) => ({ def, year, slug: `${def.key}-${year}` })));

export const festivalPageBySlug = (slug: string) => FESTIVAL_PAGES.find((p) => p.slug === slug);

const BAKE_YEAR = Number(BAKE_DATE.slice(0, 4));
/** The same festival's page in another year. */
export const samePageIn = (p: FestivalPage, year: number) => FESTIVAL_PAGES.find((o) => o.def.key === p.def.key && o.year === year);
/** Where a finished year's page sends its visitors. */
export const movedTo = (p: FestivalPage) => (p.year < BAKE_YEAR ? samePageIn(p, p.year + 1) : undefined);
export const livePages = FESTIVAL_PAGES.filter((p) => !movedTo(p));
/** The year the menus and lists speak of: the newest that has pages. */
export const NEW_YEAR = YEARS[YEARS.length - 1];

// ── the festivals of a year ──────────────────────────────────────────────────────────────────────────────────

/** One day of the festival answer: its tithi at sunrise and the lunar month in the northern (Purnimanta) reckoning. */
export interface LunarDay { date: string; masa: string; masa_hi: string; masa_adhika: boolean }
interface YearAnswer { festivals: FestivalItem[]; days: Map<string, LunarDay> }

const _years = new Map<number, Promise<YearAnswer>>();

/**
 * Every festival the API lists for a year: twelve monthly calls, made ONCE per build process and shared by the festival
 * pages, the vrat lists and the year's calendar. A missing month throws under the nightly strict build; any other build
 * skips the month and says so.
 */
function yearAnswer(year: number): Promise<YearAnswer> {
  let made = _years.get(year);
  if (!made) {
    made = bakeOr(
      `festival calendar ${year}`,
      async () => {
        const seen = new Set<string>();
        const festivals: FestivalItem[] = [], days = new Map<string, LunarDay>();
        for (let m = 1; m <= 12; m++) {
          try {
            const data = await buildPost<{ festivals?: FestivalItem[]; days?: LunarDay[] }>("/v1/panchang/festivals", {
              dob: `${year}-${String(m).padStart(2, "0")}-01`, tob: "12:00", ...DELHI,
            });
            for (const d of data.days ?? []) days.set(d.date, d);
            for (const f of data.festivals ?? []) {
              const key = `${f.date}|${f.name}`;
              if (f.date?.startsWith(String(year)) && !seen.has(key)) {
                seen.add(key);
                festivals.push(f);
              }
            }
          } catch (e) {
            if (STRICT) throw e;
            console.warn(`[bake] festivals ${year} month ${m}: ${e instanceof Error ? e.message : String(e)} (month skipped)`);
          }
        }
        return { festivals, days };
      },
      { festivals: [], days: new Map() } as YearAnswer,
    );
    _years.set(year, made);
  }
  return made;
}

export const festivalYear = async (year: number): Promise<FestivalItem[]> => (await yearAnswer(year)).festivals;
export const lunarDays = async (year: number): Promise<Map<string, LunarDay>> => (await yearAnswer(year)).days;

/** The festival's date in a year, or null when the year's list has none (or could not be fetched). */
export async function festivalDate(def: Festival, year: number): Promise<string | null> {
  const dates = [...new Set((await festivalYear(year)).filter((f) => f.name.includes(def.match)).map((f) => f.date))];
  // one match string that hits two festivals would silently show the wrong day (Ganga Dussehra did, for months)
  if (dates.length > 1) throw new Error(`[festival-pages] "${def.match}" (${def.key}) matches ${dates.join(", ")} in ${year}: tighten it in lib/festivals.ts`);
  return dates[0] ?? null;
}

// ── one festival's page ──────────────────────────────────────────────────────────────────────────────────────

export interface Hour { hi: string; value: string }
export interface FestivalComputed {
  date: string | null; // YYYY-MM-DD; null = the build could not get it
  over: boolean;
  tithi: TithiSpan | null;
  hours: Hour[];
  /** a sentence that explains the hours, where one is needed */
  note: string | null;
  faqs: { q: string; a: string }[];
  /** other days of the same festival (Holika Dahan, the days of Navratri, the shraddha days) */
  dates: { hi: string; date: string; more?: string }[];
  datesTitle: string | null;
  /** for the festivals of several days */
  lasts: { from: string; to: string } | null;
  cities: { city: SeoCity; values: string[] }[];
  cityHeads: string[];
  shubhSlots: { name: string; start: string; end: string }[];
  abhijit: { start: string; end: string } | null;
}

const full = (d: string) => `${fmtHi(d)}, ${weekdayHi(d)}`;
/** A span of `date`; the days are named when it runs into the next one or begins on another. */
const on = (s: Span, date: string) => spanHi(s, dateOf(s.start) !== date);

const TITHI_NAMES = ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी"];
const DEVI = ["शैलपुत्री", "ब्रह्मचारिणी", "चंद्रघंटा", "कूष्मांडा", "स्कंदमाता", "कात्यायनी", "कालरात्रि", "महागौरी", "सिद्धिदात्री"];

/** The big towns first; for Chhath the ones that keep it. */
const MOON_CITIES = ["delhi", "mumbai", "kolkata", "jaipur", "lucknow", "chandigarh", "patna", "bhopal", "ahmedabad", "varanasi", "dehradun", "amritsar"];
const ARGHYA_CITIES = ["patna", "ranchi", "varanasi", "gorakhpur", "lucknow", "prayagraj", "delhi", "kolkata", "mumbai", "surat", "kanpur", "raipur"];

type Extras = Partial<Pick<FestivalComputed, "hours" | "note" | "faqs" | "dates" | "datesTitle" | "lasts">>;

async function extras(def: Festival, year: number, date: string, sky: SkyYear, tithi: TithiSpan | null): Promise<Extras> {
  const day = sky.day(date)!;
  switch (def.special) {
    case "sankranti": {
      const c = await skyCall<{ events: { utc: string; enters: { sign_index: number } }[] }>(`sankranti ${year}`, "/v1/ephemeris/crossings",
        { bodies: ["Sun"], from_date: `${year}-01-10`, to_date: `${year}-01-18`, tz: DELHI.tz });
      const at = c?.events.find((e) => e.enters.sign_index === 9);
      if (!at) return {};
      const moment = Date.parse(at.utc);
      const start = Math.max(moment, day.sunrise), punya = { start, end: day.sunset }, sixth = (day.sunset - day.sunrise) / 6;
      const late = dateOf(moment) !== date || moment > day.sunset;
      return {
        hours: [
          { hi: "सूर्य मकर राशि में कब आएंगे", value: momentHi(moment) },
          { hi: "पुण्य काल (स्नान और दान)", value: spanHi(punya) },
          { hi: "महा पुण्य काल (सबसे अच्छा समय)", value: spanHi({ start, end: Math.min(start + sixth, day.sunset) }) },
        ],
        note: late ? `सूर्य ${momentHi(moment)} बजे मकर राशि में आते हैं, यानी सूर्यास्त के बाद। इसलिए स्नान, दान और संक्रांति का पर्व अगले दिन, ${full(date)} को है।` : null,
        faqs: [{
          q: `मकर संक्रांति ${year} में 14 जनवरी को है या 15 जनवरी को?`,
          a: late
            ? `${fmtHiShort(date)} को। सूर्य ${momentHi(moment)} बजे मकर राशि में प्रवेश करते हैं। उस समय तक सूर्यास्त हो चुका होता है, इसलिए पुण्य काल अगली सुबह ${clockHi(day.sunrise)} से शुरू होता है और मकर संक्रांति ${full(date)} को मनाई जाएगी।`
            : `${fmtHiShort(date)} को। सूर्य ${momentHi(moment)} बजे मकर राशि में प्रवेश करते हैं और उसी दिन सूर्यास्त तक पुण्य काल रहता है।`,
        }],
      };
    }
    case "holi": {
      // the page's own date is the day of colours; the fire is the evening before it or earlier
      const dahan = (await festivalYear(year)).find((f) => f.name.startsWith("Holika Dahan"))?.date;
      if (!dahan) return {};
      const purnima = tithiOn(sky, dahan, 15), pradosh = kaalSpan(sky, dahan, "pradosh"), when = overlap(pradosh, purnima);
      if (!purnima || !pradosh || !when) return { dates: [{ hi: "होलिका दहन", date: dahan }, { hi: "रंगों की होली (धुलंडी)", date }], datesTitle: "होली की तारीखें" };
      const bhadraEnd = sky.bhadraEnds.find((t) => purnima.start < t && t < purnima.end) ?? purnima.start;
      const free = bhadraEnd <= when.start;
      const next = sky.day(addDaysIso(dahan, 1))!;
      const dawn = !free && bhadraEnd < next.sunrise ? { start: bhadraEnd, end: next.sunrise } : null;
      return {
        hours: [
          { hi: `होलिका दहन का समय (${fmtHiShort(dahan)})`, value: on(when, dahan) },
          { hi: "भद्रा", value: on({ start: purnima.start, end: bhadraEnd }, "") },
          ...(dawn ? [{ hi: "भद्रा के बाद का समय (भोर)", value: on(dawn, "") }] : []),
          { hi: "रंगों की होली", value: full(date) },
        ],
        note: free ? null : `होलिका दहन पूर्णिमा की शाम, प्रदोष काल में होता है। ${year} में उस शाम भद्रा भी है और ${momentHi(bhadraEnd)} तक रहेगी। भद्रा आधी रात के बाद तक चले तो दहन प्रदोष काल में ही किया जाता है; जो परिवार भद्रा पूरी तरह छोड़ते हैं, वे ${dawn ? `${spanHi(dawn)} के बीच` : "भद्रा ख़त्म होने के बाद"} करते हैं।`,
        dates: [{ hi: "होलिका दहन", date: dahan }, { hi: "रंगों की होली (धुलंडी)", date }],
        datesTitle: "होली की तारीखें",
        faqs: [{ q: `होलिका दहन ${year} कब है?`, a: `${full(dahan)} को, ${on(when, dahan)} के बीच। रंगों की होली अगले दिन ${full(date)} को खेली जाएगी।` }],
      };
    }
    case "rakhi": {
      if (!tithi) return {};
      const bhadraEnd = sky.bhadraEnds.find((t) => tithi.start < t && t < tithi.end) ?? tithi.start;
      const start = Math.max(day.sunrise, bhadraEnd), noon = overlap(kaalSpan(sky, date, "aparahna"), { start, end: tithi.end });
      const before = bhadraEnd <= day.sunrise;
      return {
        hours: [
          { hi: "राखी बांधने का समय", value: spanHi({ start, end: Math.min(tithi.end, sky.day(addDaysIso(date, 1))!.sunrise) }) },
          ...(noon ? [{ hi: "सबसे अच्छा समय (दोपहर)", value: spanHi(noon) }] : []),
          { hi: "भद्रा ख़त्म", value: momentHi(bhadraEnd) },
        ],
        note: before
          ? `इस साल भद्रा सूर्योदय से पहले ही ख़त्म हो जाती है, इसलिए राखी सुबह ${clockHi(day.sunrise).split(" ")[1]} से ${clockHi(tithi.end)} तक कभी भी बांध सकते हैं।`
          : `इस दिन ${clockHi(bhadraEnd)} तक भद्रा है। राखी उसके बाद ही बांधें।`,
        faqs: [{ q: `रक्षाबंधन ${year} पर भद्रा कब तक है?`, a: `भद्रा ${momentHi(tithi.start)} से ${momentHi(bhadraEnd)} तक है। ${before ? `यानी ${full(date)} को सूर्योदय के समय भद्रा नहीं है और सुबह से ही राखी बांध सकते हैं।` : "राखी उसके बाद बांधें।"}` }],
      };
    }
    case "ekadashi": {
      const parana = paranaOf(sky, date), next = addDaysIso(date, 1);
      return parana ? {
        hours: [{ hi: "व्रत खोलने का समय (पारण)", value: `${fmtHi(next)}, ${spanHi(parana)}` }],
        faqs: [{ q: `${def.hi} ${year} का व्रत कब खोलें?`, a: `${full(next)} को ${spanHi(parana)} के बीच (दिल्ली का समय)। पारण द्वादशी तिथि में और हरि वासर ख़त्म होने के बाद किया जाता है।` }],
      } : {};
    }
    case "chhath": {
      const d = (n: number) => addDaysIso(date, n), morning = sky.day(d(1))!;
      return {
        hours: [
          { hi: `शाम का अर्घ्य (${fmtHiShort(date)})`, value: `सूर्यास्त ${clockHi(day.sunset)}` },
          { hi: `सुबह का अर्घ्य (${fmtHiShort(d(1))})`, value: `सूर्योदय ${clockHi(morning.sunrise)}` },
        ],
        dates: [
          { hi: "नहाय-खाय", date: d(-2) }, { hi: "खरना", date: d(-1) },
          { hi: "संध्या अर्घ्य (डूबते सूर्य को)", date }, { hi: "उषा अर्घ्य (उगते सूर्य को) और पारण", date: d(1) },
        ],
        datesTitle: `छठ पूजा ${year} के चार दिन`,
      };
    }
    case "navratri": {
      const autumn = def.key === "navratri", list = await festivalYear(year);
      const end = list.find((f) => f.name.startsWith(autumn ? "Maha Navami" : "Rama Navami"))?.date;
      const noon = overlap(abhijit(sky, date), tithi);
      const days = end ? Math.round((Date.parse(end) - Date.parse(date)) / 86_400_000) + 1 : 0;
      return {
        hours: noon ? [{ hi: "अभिजीत मुहूर्त (सुबह न हो पाए तो)", value: spanHi(noon) }] : [],
        // nine forms on nine days; where a tithi is lost or doubled the days are left without a form rather than guessed
        dates: end ? Array.from({ length: days }, (_, i) => ({
          hi: days === 9 ? `दिन ${i + 1}: मां ${DEVI[i]}` : i === 0 ? "पहला दिन, घटस्थापना" : i === days - 1 ? "नवमी" : `दिन ${i + 1}`, date: addDaysIso(date, i),
        })) : [],
        datesTitle: end ? `${def.hi} ${year}: ${days} दिन की तारीखें` : null,
        lasts: end ? { from: date, to: end } : null,
      };
    }
    case "pitru": {
      const list = await festivalYear(year), last = list.find((f) => f.name.startsWith("Sarva Pitru"))?.date;
      if (!last) return {};
      // a tithi's shraddha is on the day whose afternoon (aparahna) it covers most; two tithis can share a day
      const from = sky.tithis.findIndex((t) => t.n === 15 && t.start > Date.parse(`${last}T00:00:00Z`) - 17 * 86_400_000);
      const rows = sky.tithis.slice(from, from + 16).map((t) => {
        let best = { date: "", ms: -1 };
        for (let k = -1; k < 3; k++) {
          const d = addDaysIso(dateOf(t.start), k), shared = overlap(kaalSpan(sky, d, "aparahna"), t);
          const len = shared ? shared.end - shared.start : 0;
          if (len > best.ms) best = { date: d, ms: len };
        }
        const name = t.n === 15 ? "पूर्णिमा श्राद्ध" : t.n === 30 ? "सर्व पितृ अमावस्या" : `${TITHI_NAMES[t.n - 16]} श्राद्ध`;
        return { hi: name, date: best.date };
      });
      return {
        lasts: { from: rows[0].date, to: rows[15].date },
        dates: rows, datesTitle: `पितृ पक्ष ${year}: सभी श्राद्ध की तारीखें`,
        hours: [{ hi: "पहला श्राद्ध (पूर्णिमा)", value: full(rows[0].date) }, { hi: "सर्व पितृ अमावस्या", value: full(rows[15].date) }],
        faqs: [{ q: `पितृ पक्ष ${year} कब से कब तक है?`, a: `${full(rows[0].date)} (पूर्णिमा श्राद्ध) से ${full(rows[15].date)} (सर्व पितृ अमावस्या) तक।` }],
      };
    }
    default: return {};
  }
}

interface RiseDay { date: string; sunrise: { utc: string } | null; sunset: { utc: string } | null; moonrise: { utc: string } | null }

async function cityRows(def: Festival, date: string): Promise<Pick<FestivalComputed, "cities" | "cityHeads">> {
  if (!def.cities) return { cities: [], cityHeads: [] };
  const list = (def.cities === "moonrise" ? MOON_CITIES : ARGHYA_CITIES).map((s) => cityBySlug(s)!);
  const rows = await Promise.all(list.map(async (city) => {
    const r = await skyCall<{ days: RiseDay[] }>(`${def.key} ${city.slug}`, "/v1/ephemeris/rise-set", { from_date: date, days: 2, lat: city.lat, lon: city.lon, tz: city.tz });
    if (!r) return null;
    const [today, next] = r.days, at = (m: { utc: string } | null) => (m ? Date.parse(m.utc) : null);
    const noon = Date.parse(`${date}T12:00:00+05:30`);
    const moon = [at(today.moonrise), at(next.moonrise)].find((m) => m !== null && m > noon) ?? null;
    const values = def.cities === "moonrise" ? [moon] : [at(today.sunset), at(next.sunrise)];
    return values.every((v): v is number => v !== null) ? { city, values: values.map(clockHi) } : null;
  }));
  return { cities: rows.filter((r) => r !== null), cityHeads: def.cities === "moonrise" ? ["चांद निकलने का समय"] : ["शाम का अर्घ्य (सूर्यास्त)", "सुबह का अर्घ्य (सूर्योदय)"] };
}

const NONE: FestivalComputed = {
  date: null, over: false, tithi: null, hours: [], note: null, faqs: [], dates: [], datesTitle: null, lasts: null, cities: [], cityHeads: [], shubhSlots: [], abhijit: null,
};

export async function computeFestival({ def, year }: FestivalPage): Promise<FestivalComputed> {
  const date = await festivalDate(def, year);
  if (!date) return NONE;
  const [sky, day, cities] = await Promise.all([
    skyYear(year),
    skyCall<{ choghadiya?: { type: string; name: string; quality: string; start: string; end: string }[]; abhijit?: { start: string; end: string } }>(`muhurta ${def.key} ${year}`, "/v1/muhurta/full", { date, ...DELHI }),
    cityRows(def, date),
  ]);
  const tithi = sky && def.tithi ? tithiOn(sky, date, def.tithi) : null;
  const more = sky ? await extras(def, year, date, sky, tithi) : {};
  const hours = sky ? (def.hours ?? []).flatMap((h) => {
    const span = kaalSpan(sky, date, h.kaal), shown = h.whole ? span : overlap(span, tithi);
    return shown ? [{ hi: h.hi, value: on(shown, date) }] : [];
  }) : [];
  return {
    ...NONE, ...cities, ...more,
    date, over: date < BAKE_DATE, tithi,
    hours: [...hours, ...(more.hours ?? [])],
    shubhSlots: (day?.choghadiya ?? []).filter((p) => p.type === "day" && (p.quality === "Excellent" || p.quality === "Good")).map(({ name, start, end }) => ({ name, start, end })),
    abhijit: day?.abhijit ?? null,
  };
}
