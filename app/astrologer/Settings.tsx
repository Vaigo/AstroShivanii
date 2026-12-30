"use client";
/** The astrologer's own method: one choice for every tool, saved with the account. */
import { useState } from "react";
import { pickMessageLang } from "@/lib/hindi-labels";
import { fmtDate, GRAHA, nowAt, running, SIGN_LORD, type ChartData, type DeskOptions, type Two } from "./data";
import { useAutosave, useChosen } from "./desk";
import { HelpSettings } from "./Help";
import { degreesOf, retroOf, signsOf } from "./Main";
import { ChartCard, gname, PageHead, Saved, say, sname, StyleSwitch, type ToolProps } from "./ui";
import { AYANAMSA, ayanamsaName } from "./words";

export const DEFAULTS: DeskOptions = {
  ayanamsa: "lahiri", ayanamsa_value: null, node: "true", positions: "apparent", sunrise: "drik", dasha_year: "true_sidereal", ashtakavarga: "parashara", chalit: "equal",
  karakas: 8, arudha_lord: "strongest_rules", arudha_exception: true, chara_lord: "strongest_rules", chara_cycle: "repeat", chara_exalted: false, chara_first: "next_sign",
  d2: "parashara", d3: "parashara", d9: "parashara", d10: "parashara", d30: "parashara", d60: "parashara", chart: "north",
};
type Choice = [string, string, string];
const LORDS: Choice[] = [["strongest_rules", "दोनों में जो बली हो", "The stronger of the two"], ["classical", "सिर्फ़ मंगल और शनि", "Mars and Saturn only"], ["nodes_only", "सिर्फ़ केतु और राहु", "Ketu and Rahu only"]];
interface Row { k: keyof DeskOptions; hi: string; en: string; whyHi: string; whyEn: string; of: Choice[] }
const PARASHARA: Choice = ["parashara", "पाराशर", "Parashara"];
export const VARGA_METHODS: Row[] = [
  { k: "d2", hi: "D-2 होरा", en: "D-2 Hora", whyHi: "पाराशर होरा में सिर्फ़ कर्क और सिंह आते हैं", whyEn: "Parashara's hora has only Cancer and Leo", of: [PARASHARA, ["uma_shambhu", "उमा-शंभु", "Uma-Shambhu"], ["in_turn", "परिवृत्ति (बारी-बारी)", "Parivritti (in turn)"], ["samasaptaka", "समसप्तक", "Samasaptaka"], ["kashinatha", "काशीनाथ", "Kashinatha"], ["jagannatha", "जगन्नाथ", "Jagannatha"]] },
  { k: "d3", hi: "D-3 द्रेष्काण", en: "D-3 Drekkana", whyHi: "पाराशर: अपनी राशि, पाँचवीं, नौवीं", whyEn: "Parashara: the sign, its 5th, its 9th", of: [PARASHARA, ["jagannatha", "जगन्नाथ", "Jagannatha"], ["somanatha", "सोमनाथ", "Somanatha"], ["in_turn", "परिवृत्ति (बारी-बारी)", "Parivritti (in turn)"], ["uma_shambhu", "परिवृत्ति, सम राशि उल्टी", "Parivritti, even signs reversed"]] },
  { k: "d9", hi: "D-9 नवांश", en: "D-9 Navamsha", whyHi: "पाराशर नवांश ही सबसे ज़्यादा चलता है", whyEn: "Parashara's navamsha is what nearly everyone uses", of: [PARASHARA, ["kalachakra", "कालचक्र", "Kalachakra"], ["krishna_mishra", "कृष्ण मिश्र", "Krishna Mishra"], ["even_reversed", "सम राशि के भाग उल्टे", "Parts of even signs reversed"]] },
  { k: "d10", hi: "D-10 दशांश", en: "D-10 Dashamsha", whyHi: "फ़र्क़ सम राशियों की गिनती में है", whyEn: "The methods differ in how even signs are counted", of: [PARASHARA, ["even_back", "सम राशि में उल्टी गिनती", "Even signs count backward"], ["even_reversed", "सम राशि के भाग उल्टे", "Parts of even signs reversed"], ["in_turn", "परिवृत्ति (बारी-बारी)", "Parivritti (in turn)"]] },
  { k: "d30", hi: "D-30 त्रिंशांश", en: "D-30 Trimshamsha", whyHi: "पाराशर में पाँच असमान भाग, बाक़ी में तीस बराबर", whyEn: "Parashara has five unequal parts, the others thirty equal ones", of: [PARASHARA, ["in_turn", "परिवृत्ति (बारी-बारी)", "Parivritti (in turn)"], ["from_itself", "अपनी राशि से गिनती", "Counted from the sign itself"]] },
  { k: "d60", hi: "D-60 षष्ट्यंश", en: "D-60 Shashtyamsha", whyHi: "पाराशर: अपनी राशि से गिनती", whyEn: "Parashara: counted from the sign itself", of: [PARASHARA, ["from_aries", "मेष से गिनती", "Counted from Aries"], ["even_reversed", "सम राशि के भाग उल्टे", "Parts of even signs reversed"]] },
];
const YN = (yes: Two, no: Two): Choice[] => [["true", yes.hi, yes.en], ["false", no.hi, no.en]];
export const GROUPS: Array<{ hi: string; en: string; rows: Row[] }> = [
  { hi: "कैलकुलेशन", en: "Calculation", rows: [
    { k: "ayanamsa", hi: "अयनांश", en: "Ayanamsa", whyHi: "राशिचक्र कहाँ से शुरू माना जाए। भारत सरकार का पंचांग लाहिड़ी लेता है। केपी टूल हमेशा कृष्णमूर्ति पर चलता है।", whyEn: "Where the zodiac begins. India's national almanac uses Lahiri. The KP tool always keeps Krishnamurti.", of: Object.entries(AYANAMSA).map(([k, t]) => [k, t.hi, t.en]) },
    { k: "node", hi: "राहु-केतु", en: "Rahu and Ketu", whyHi: "सत्य राहु अपनी असली, डोलती चाल से चलता है, मध्यम राहु औसत चाल से। फ़र्क़ क़रीब पौने दो अंश तक।", whyEn: "The true node moves unevenly as it really does, the mean node evenly. They differ by up to about one and three quarter degrees.", of: [["true", "सत्य (स्पष्ट)", "True"], ["mean", "मध्यम", "Mean"]] },
    { k: "positions", hi: "ग्रह स्पष्ट", en: "Positions", whyHi: "पहले दोनों दृक् हैं, यानी असली आकाश से; उनमें फ़र्क़ एक कला के आस-पास या उससे कम। तीसरा सूर्य सिद्धांत ग्रंथ से है, मकरंद के बीज के साथ, जैसे काशी और बिहार के कई पंचांग बनते हैं।", whyEn: "The first two are drik, from the real sky, about a minute of arc apart or less. The third is by the book Surya Siddhanta with the Makaranda bija, the way many panchangs of Kashi and Bihar are made.", of: [["apparent", "दृक्: जैसे आकाश में दिखते हैं", "Drik: as seen in the sky"], ["true", "दृक्: जहाँ ग्रह सच में हैं", "Drik: where they really are"], ["surya", "सूर्य सिद्धांत से", "By the Surya Siddhanta"]] },
    { k: "sunrise", hi: "सूर्योदय", en: "Sunrise", whyHi: "इष्ट काल, वार, होरा और विशेष लग्न इसी से गिने जाते हैं। भारत में फ़र्क़ क़रीब चार मिनट तक।", whyEn: "Ishta kaal, weekday, hora and the special lagnas are counted from it. In India they are up to about four minutes apart.", of: [["drik", "सूर्य का ऊपरी किनारा दिखे", "Upper edge of the Sun visible"], ["disc_center", "सूर्य का केंद्र दिखे", "Middle of the Sun visible"], ["hindu", "केंद्र क्षितिज पर, वायु का असर छोड़कर", "Middle on the horizon, without the air's effect"]] },
    { k: "dasha_year", hi: "दशा का साल", en: "Dasha year", whyHi: "विंशोत्तरी, योगिनी, चर और सुदर्शन दशा की तारीख़ें इसी साल से बनती हैं।", whyEn: "The dates of Vimshottari, Yogini, Chara and Sudarshana dashas come from this year.", of: [["true_sidereal", "नाक्षत्र सौर वर्ष (सूर्य का पूरा चक्कर)", "Sidereal solar year (the Sun's full round)"], ["true_tropical", "सायन सौर वर्ष", "Tropical solar year"], ["mean_sidereal", "365.2564 दिन", "365.2564 days"], ["julian", "365.25 दिन", "365.25 days"], ["gregorian", "365.2425 दिन", "365.2425 days"], ["savana", "360 दिन (सावन वर्ष)", "360 days (savana year)"], ["lunar", "354.37 दिन (चांद्र वर्ष)", "354.37 days (lunar year)"]] },
    { k: "ashtakavarga", hi: "अष्टकवर्ग", en: "Ashtakavarga", whyHi: "चंद्र और शुक्र की टेबल में छह जगह फ़र्क़ है।", whyEn: "The Moon's and Venus's tables differ in six places.", of: [PARASHARA, ["varahamihira", "वराहमिहिर", "Varahamihira"]] },
  ] },
  { hi: "भाव चलित", en: "Bhava chalit", rows: [
    { k: "chalit", hi: "चलित भाव", en: "Chalit houses", whyHi: "मुख्य कुंडली में ‘चलित’ और ‘भाव’ टेबल इसी से बनती है। लग्न कुंडली राशि से ही रहती है।", whyEn: "The Chalit chart and the Bhavas table use it. The birth chart itself stays by sign.", of: [["equal", "समान भाव (लग्न बीच में)", "Equal (lagna in the middle)"], ["sripati", "श्रीपति", "Sripati"], ["placidus", "प्लेसिडस", "Placidus"]] },
  ] },
  { hi: "जैमिनी", en: "Jaimini", rows: [
    { k: "karakas", hi: "चर कारक", en: "Chara karakas", whyHi: "आठ में राहु भी गिना जाता है और पितृ कारक अलग होता है।", whyEn: "Eight counts Rahu too and has a separate Pitri karaka.", of: [["8", "8 कारक", "8 karakas"], ["7", "7 कारक", "7 karakas"]] },
    { k: "arudha_lord", hi: "पद: वृश्चिक और कुंभ का स्वामी", en: "Padas: lord of Scorpio and Aquarius", whyHi: "आरूढ़ पद निकालते समय किसे स्वामी मानें।", whyEn: "Whose place is counted when a pada is found.", of: LORDS },
    { k: "arudha_exception", hi: "पद का अपवाद", en: "Pada exception", whyHi: "पद उसी भाव या उससे सातवें में पड़े तो वहाँ से दसवाँ लेना।", whyEn: "When a pada falls in the house itself or its 7th, the 10th from there is taken.", of: YN({ hi: "लगाएँ", en: "Apply" }, { hi: "न लगाएँ", en: "Do not apply" }) },
    { k: "chara_lord", hi: "चर दशा: वृश्चिक और कुंभ का स्वामी", en: "Chara dasha: lord of Scorpio and Aquarius", whyHi: "दशा के साल इसी स्वामी तक गिने जाते हैं।", whyEn: "The years of a period are counted up to this lord.", of: LORDS },
    { k: "chara_cycle", hi: "चर दशा का दूसरा चक्र", en: "Chara dasha, second cycle", whyHi: "बारह राशियाँ पूरी होने के बाद के साल।", whyEn: "The years once the twelve signs are over.", of: [["repeat", "वही साल फिर से", "The same years again"], ["complement12", "12 में से बचे साल", "What is left of 12"]] },
    { k: "chara_exalted", hi: "उच्च-नीच का साल", en: "Year for exaltation", whyHi: "स्वामी उच्च हो तो एक साल जोड़ना, नीच हो तो घटाना।", whyEn: "One year more when the lord is exalted, one less when debilitated.", of: YN({ hi: "जोड़ें-घटाएँ", en: "Add and take away" }, { hi: "न जोड़ें", en: "Leave out" }) },
    { k: "chara_first", hi: "चर दशा की पहली अंतर्दशा", en: "First antardasha of Chara", whyHi: "महादशा में सबसे पहले किस राशि की अंतर्दशा चले।", whyEn: "Whose antardasha runs first in a mahadasha.", of: [["next_sign", "अगली राशि की", "The next sign's"], ["own_sign", "उसी राशि की", "The sign's own"]] },
  ] },
  { hi: "वर्ग", en: "Vargas", rows: VARGA_METHODS },
];

/** One setting as a list to choose from; the stored type (number, true/false) is kept. */
export function Choose({ row, hi, on, off }: { row: Row; hi: boolean; on?: (p: Promise<void>) => void; off?: boolean }) {
  const { options, choose } = useChosen(), now = options[row.k];
  const put = (t: string) => {
    const v = typeof now === "number" ? +t : typeof now === "boolean" ? t === "true" : t;
    const p = choose({ [row.k]: v, ...(row.k === "ayanamsa" ? { ayanamsa_value: t === "custom" ? 23.86 : null } : {}) });
    if (on) on(p); else p.catch(() => {});
  };
  return <select value={String(now)} disabled={off} onChange={(e) => put(e.target.value)} aria-label={hi ? row.hi : row.en}>{row.of.map(([v, h, e]) => <option key={v} value={v}>{hi ? h : e}</option>)}</select>;
}

const PRESETS: Array<Two & { id: string; whatHi: string; whatEn: string; set: Partial<DeskOptions> }> = [
  { id: "shivanii", hi: "शिवानी जी का तरीक़ा", en: "Shivanii's method", whatHi: "लाहिड़ी, सत्य राहु, पाराशर वर्ग", whatEn: "Lahiri, true node, Parashara vargas", set: {} },
  { id: "almanac", hi: "पंचांग वाला तरीक़ा", en: "The almanacs' method", whatHi: "लाहिड़ी, मध्यम राहु, जैसे ज़्यादातर पंचांग", whatEn: "Lahiri and the mean node, as most almanacs", set: { node: "mean" } },
  { id: "chitra", hi: "सत्य चित्रा वाला तरीक़ा", en: "True Chitra method", whatHi: "सत्य चित्रा, मध्यम राहु, केंद्र से सूर्योदय, उमा-शंभु होरा", whatEn: "True Chitra, mean node, sunrise by the Sun's middle, Uma-Shambhu hora", set: { ayanamsa: "true_citra", node: "mean", positions: "true", sunrise: "hindu", d2: "uma_shambhu" } },
  { id: "surya", hi: "सूर्य सिद्धांत वाला तरीक़ा", en: "Surya Siddhanta method", whatHi: "ग्रह, लग्न और अयनांश सूर्य सिद्धांत से", whatEn: "Grahas, lagna and ayanamsa by the Surya Siddhanta", set: { positions: "surya" } },
];
/** What the Surya Siddhanta settles by itself: the choice waits, greyed out, until the account goes back to the real sky. */
const SETTLED: Partial<Record<keyof DeskOptions, Two>> = {
  ayanamsa: { hi: "अभी सूर्य सिद्धांत का अपना अयनांश चल रहा है।", en: "The Surya Siddhanta's own ayanamsa is in use now." },
  node: { hi: "सूर्य सिद्धांत में राहु एक ही तरह का है, मध्यम।", en: "The Surya Siddhanta has one kind of Rahu, the mean one." },
};

export default function Settings({ client, chart, hi, style, setStyle, tour }: ToolProps & { chart: ChartData; tour: () => void }) {
  const { options, choose } = useChosen();
  const [state, setState] = useState<"" | "busy" | "ok" | "bad">("");
  const [error, setError] = useState("");
  const watch = (p: Promise<void>) => { setState("busy"); setError(""); p.then(() => setState("ok"), (e: Error) => { setState("bad"); setError(pickMessageLang(e.message, hi)); }); };
  const own = useAutosave<number>((v) => choose({ ayanamsa: "custom", ayanamsa_value: v }));
  const same = (set: Partial<DeskOptions>) => (Object.keys(DEFAULTS) as Array<keyof DeskOptions>).every((k) => k === "chart" || options[k] === (k in set ? set[k] : DEFAULTS[k]));
  const surya = options.positions === "surya", settled = (k: keyof DeskOptions) => (surya ? SETTLED[k] : undefined);
  const p = chart.planets, now = nowAt(chart.tz), maha = chart.dasha.maha[running(chart.dasha.maha, now)], antar = maha?.antardashas?.[running(maha.antardashas, now)];
  const facts: Array<[string, string]> = [
    [hi ? "अयनांश" : "Ayanamsa", `${ayanamsaName(options, hi)} ${chart.ayanamsa.toFixed(4)}°`], [hi ? "लग्न" : "Lagna", `${sname(chart.lagna.sign_index, hi)} ${chart.lagna.dms}`],
    [hi ? "चंद्र" : "Moon", `${sname(p.Moon.sign_index, hi)} ${p.Moon.dms}`], [hi ? "राहु" : "Rahu", `${sname(p.Rahu.sign_index, hi)} ${p.Rahu.dms}`], [hi ? "सूर्योदय" : "Sunrise", chart.panchang.sun_rise],
    ...(maha && antar ? [[hi ? "अभी की दशा" : "Running dasha", hi ? `${gname(maha.lord, hi)}, ${gname(antar.lord, hi)}, ${fmtDate(antar.end_time, hi)} तक` : `${GRAHA[maha.lord].en}, ${GRAHA[antar.lord].en}, until ${fmtDate(antar.end_time, hi)}`] as [string, string]] : []),
    [hi ? "लग्नेश" : "Lagna lord", gname(SIGN_LORD[chart.lagna.sign_index], hi)],
  ];
  return (
    <section>
      <PageHead title={hi ? "सेटिंग" : "Settings"} sub={hi ? "जो यहाँ चुनेंगे, वही हर टूल और PDF रिपोर्ट में चलेगा। चुनते ही सेव हो जाता है।" : "What you choose here is used by every tool and the PDF report. It is saved as you choose."}>
        <Saved state={state} hi={hi} retry={() => watch(choose({}))} />
      </PageHead>
      {error && <p className="wb-err big" role="alert">{error}</p>}
      <div className="wb-presets" role="group" aria-label={hi ? "तैयार सेटिंग" : "Ready methods"}>
        {PRESETS.map((x) => <button key={x.id} type="button" aria-pressed={same(x.set)} onClick={() => watch(choose({ ...DEFAULTS, chart: options.chart, ...x.set }))}><b>{say(x, hi)}</b><span>{hi ? x.whatHi : x.whatEn}</span></button>)}
        {!PRESETS.some((x) => same(x.set)) && <p>{hi ? "अभी आपकी अपनी सेटिंग चल रही है।" : "Your own method is in use now."}</p>}
      </div>
      <div className="wb-split wb-options">
        <div className="wb-stack">
          {GROUPS.map((g) => (
            <section key={g.en} className="wb-card"><header><h2>{hi ? g.hi : g.en}</h2></header>
              {g.rows.map((r) => (
                <div key={r.k} className={`wb-option${options[r.k] === DEFAULTS[r.k] ? "" : " mine"}`}>
                  <div><b>{hi ? r.hi : r.en}</b><small>{hi ? r.whyHi : r.whyEn}</small></div>
                  <div><Choose row={r} hi={hi} on={watch} off={!!settled(r.k)} />
                    {settled(r.k) && <small className="settled">{say(settled(r.k)!, hi)}</small>}
                    {r.k === "ayanamsa" && !surya && options.ayanamsa === "custom" && <label className="own">{hi ? "1 जनवरी 2000 को, अंश में (0 से 40)" : "On 1 January 2000, in degrees (0 to 40)"}<input key={options.ayanamsa} type="number" min={0} max={40} step={0.0001} defaultValue={options.ayanamsa_value ?? 23.86} onChange={(e) => { const v = e.target.valueAsNumber; if (v >= 0 && v <= 40) own.push(v); }} onBlur={own.flush} /></label>}</div>
                </div>
              ))}
            </section>
          ))}
          <HelpSettings hi={hi} tour={tour} />
        </div>
        <aside className="wb-stack wb-effect">
          <ChartCard title={hi ? "इस कुंडली पर असर" : "What it does to this chart"} client={client} hi={hi} extra={<StyleSwitch {...{ hi, style, setStyle }} />} lagna={chart.lagna.sign_index} signs={signsOf(chart)} degrees={degreesOf(chart)} retro={retroOf(chart)} style={style} label={hi ? "लग्न कुंडली" : "Birth chart"}>
            <dl className="wb-dl in">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </ChartCard>
          {surya && <p className="wb-hint">{hi ? "सूर्य सिद्धांत के ग्रह असली आकाश से अलग पड़ते हैं: चंद्र क़रीब साढ़े तीन अंश तक, बुध और शुक्र कभी-कभी बारह-तेरह अंश तक। इसलिए तिथि, नक्षत्र और दशा की तारीख़ें भी बदलती हैं। सूर्योदय, ग्रहण और केपी असली आकाश से ही रहते हैं।" : "The Surya Siddhanta puts the grahas away from the real sky: the Moon by up to about three and a half degrees, Mercury and Venus at times by twelve or thirteen. So the tithi, the nakshatra and the dasha dates change too. Sunrise, eclipses and KP stay with the real sky."}</p>}
          <p className="wb-hint">{hi ? "विंशोपक बल, कारकांश और योग हमेशा पाराशर के वर्गों से निकलते हैं, क्योंकि उनके नियम पाराशर के हैं।" : "Vimshopaka strength, karakamsha and yogas always use Parashara's vargas, because their rules are his."}</p>
        </aside>
      </div>
    </section>
  );
}
