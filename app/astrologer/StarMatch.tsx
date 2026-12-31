"use client";
/** Matching without two birth times: from the birth star, from the date alone, or from the first sound of the name. */
import { useState } from "react";
import type { Place } from "@/components/PlaceSearch";
import type { ChartData, Client, StarDayData, StarMatchData, StarPada } from "./data";
import { starLines } from "./glance";
import { kootRows, Koots, KOOT_NAMES, RAJJU, toneOf } from "./Koots";
import { City, Said, useHere } from "./Strips";
import { Term } from "./Term";
import { Csv, Failed, Glance, say, sname, Switch, Table, Tag, useTool, Wait } from "./ui";
import { NAKSHATRA, SOUND } from "./words";

type Who = "boy" | "girl";
interface Known extends StarPada { how: "star" | "date" | "letter"; date: string; place: Place }
/** Nothing picked yet: the star is -1. */
const NONE = { star: -1, pada: 1 };
const at = (p: StarPada) => p.star * 4 + p.pada - 1, signOf = (p: StarPada) => Math.floor(at(p) / 9), same = (a: StarPada, b: StarPada) => at(a) === at(b);

export default function StarMatch({ client, chart, girl, swap, hi }: { client: Client; chart: ChartData; /** the open chart is the bride's */ girl: boolean; swap: () => void; hi: boolean }) {
  const [here] = useHere();
  const [own] = useState<StarPada>(() => { const m = chart.planets.Moon, i = Math.floor((m.sign_index * 30 + m.degrees) / (360 / 108) + 1e-9) % 108; return { star: Math.floor(i / 4), pada: (i % 4) + 1 }; });
  const [mine, setMine] = useState<Known>({ ...own, how: "star", date: "", place: here });
  const [other, setOther] = useState<Known>({ ...NONE, how: "star", date: "", place: here });
  const [seen, setSeen] = useState<Who>(girl ? "girl" : "boy"), [told, setTold] = useState<number | null>(null);
  const day = (k: Known) => (k.how === "date" && k.date ? { date: k.date, lat: k.place.lat, lon: k.place.lon, timezone: k.place.tzName } : null);
  const myDay = useTool<StarDayData>("starday", day(mine)), otherDay = useTool<StarDayData>("starday", day(other));
  /** With a date only one of that day's padas counts: the pressed one, or the one at the middle of the day. */
  const fix = (k: Known, parts?: StarDayData["parts"]): StarPada => { const p = parts?.find((x) => same(x, k)) ?? parts?.find((x) => x.until.slice(11) > "12:00" || x.until.slice(0, 10) > k.date) ?? k; return { star: p.star, pada: p.pada }; };
  const me = fix(mine, day(mine) ? myDay.data?.parts : undefined), them = fix(other, day(other) ? otherDay.data?.parts : undefined);
  const picked = them.star >= 0, second = picked ? them : { star: 0, pada: 1 }, boy = girl ? second : me, bride = girl ? me : second;
  const { data: d, error, busy } = useTool<StarMatchData>("starmatch", { boy, girl: bride });
  const name = (p: StarPada) => `${say(NAKSHATRA[p.star], hi)} ${hi ? "पद" : "pada"} ${p.pada}, ${sname(signOf(p), hi)}`;
  const WHO: Record<Who, string> = { boy: hi ? "वर" : "Groom", girl: hi ? "वधू" : "Bride" };
  const panel = (who: Who, k: Known, set: (k: Known) => void, value: StarPada, got: typeof myDay, isMine: boolean) => {
    const parts = day(k) && got.data ? got.data.parts : null, all = d?.with_all[who === "boy" ? "girl" : "boy"];
    return (
      <div className="wb-card wb-known"><small>{WHO[who]}{isMine && `: ${client.name}`}</small><b>{value.star < 0 ? "–" : name(value)}</b>
        <Switch value={k.how} set={(how) => set({ ...k, ...value, how })} label={hi ? "क्या पता है" : "What is known"} options={[["star", hi ? "नक्षत्र" : "Star"], ["date", hi ? "सिर्फ़ तारीख़" : "Date only"], ["letter", hi ? "नाम का अक्षर" : "Name's sound"]]} />
        {k.how === "star" && <div className="pick"><select aria-label={hi ? "नक्षत्र" : "Star"} value={k.star} onChange={(e) => set({ ...k, star: +e.target.value })}>{k.star < 0 && <option value={-1} disabled>{hi ? "नक्षत्र चुनें" : "Choose the star"}</option>}{NAKSHATRA.map((n, i) => <option key={n.en} value={i}>{say(n, hi)}</option>)}</select>
          {k.star >= 0 && <select aria-label={hi ? "पद" : "Pada"} value={k.pada} onChange={(e) => set({ ...k, pada: +e.target.value })}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{hi ? "पद" : "Pada"} {n} ({SOUND(k.star, n, hi)}), {sname(signOf({ star: k.star, pada: n }), hi)}</option>)}</select>}</div>}
        {k.how === "letter" && <div className="pick"><select aria-label={hi ? "नाम का पहला अक्षर" : "First sound of the name"} value={k.star < 0 ? -1 : at(k)} onChange={(e) => set({ ...k, star: Math.floor(+e.target.value / 4), pada: (+e.target.value % 4) + 1 })}>{k.star < 0 && <option value={-1} disabled>{hi ? "नाम का पहला अक्षर चुनें" : "Choose the first sound"}</option>}{NAKSHATRA.map((n, s) => <optgroup key={n.en} label={say(n, hi)}>{[1, 2, 3, 4].map((p) => <option key={p} value={s * 4 + p - 1}>{SOUND(s, p, hi)} ({say(n, hi)} {p})</option>)}</optgroup>)}</select></div>}
        {k.how === "date" && <><div className="pick"><input type="date" aria-label={hi ? "जन्म तारीख़" : "Date of birth"} value={k.date} min="1800-01-02" max="2399-12-30" onChange={(e) => e.target.value.length === 10 && set({ ...k, date: e.target.value })} /><City place={k.place} set={(place) => set({ ...k, place })} hi={hi} /></div>
          {got.error ? <Failed error={got.error} hi={hi} /> : parts ? <><p>{hi ? "उस दिन चंद्र इन पदों में था। जन्म का अंदाज़न समय चुनें:" : "The Moon was in these padas that day. Choose the likely time:"}</p>
            <div className="wb-chips">{parts.map((p) => <button key={p.from} type="button" aria-pressed={same(p, value)} onClick={() => set({ ...k, star: p.star, pada: p.pada })}>{say(NAKSHATRA[p.star], hi)} {p.pada} <span>{p.from.slice(11)} – {p.until.slice(0, 10) > k.date ? "24:00" : p.until.slice(11)}</span>{all && !busy && <i className={`wb-tag ${toneOf(all[at(p)].total)}`}>{all[at(p)].total}</i>}</button>)}</div></> : <p>{hi ? "जन्म की तारीख़ और शहर भरें।" : "Fill in the date and the city of birth."}</p>}</>}
      </div>
    );
  };
  const shown = d && !picked ? (girl ? "girl" : "boy") : seen;
  const left = girl ? panel("girl", mine, setMine, me, myDay, true) : panel("boy", mine, setMine, me, myDay, true), right = girl ? panel("boy", other, setOther, them, otherDay, false) : panel("girl", other, setOther, them, otherDay, false);
  const pickers = <div className="wb-couple known">{left}<button type="button" className="wb-get" onClick={() => { swap(); setSeen(seen === "boy" ? "girl" : "boy"); }}>{hi ? "वर-वधू बदलें" : "Swap"}</button>{right}</div>;
  if (!d) return <>{pickers}<Wait error={error} hi={hi} /></>;
  const padaText = (i: number) => { const x = d.with_all[shown][i], s = Math.floor(i / 4); return `${say(NAKSHATRA[s], hi)} ${hi ? "पद" : "pada"} ${(i % 4) + 1}, ${sname(Math.floor(i / 9), hi)}: ${hi ? `36 में से ${x.total}` : `${x.total} of 36`}${x.nadi ? (hi ? ", नाड़ी दोष" : ", Nadi dosha") : ""}${x.bhakoot ? (hi ? ", भकूट दोष" : ", Bhakoot dosha") : ""}`; };
  const A = d.ashtakoot, R = d.rajju, letter = mine.how === "letter" || other.how === "letter";
  return (
    <div className={busy ? "wb-busy" : ""}>
      {pickers}
      {letter && <p className="wb-shutline">{hi ? "नाम से मिलान तब करें जब जन्म की तारीख़ भी पता न हो। नाम जन्म के नक्षत्र से न रखा गया हो तो यह जन्म का मिलान नहीं है।" : "Match by the name only when even the date of birth is not known. If the name was not given by the birth star, this is not a match of the births."}</p>}
      {!picked ? <p className="wb-told">{hi ? "दूसरे का नक्षत्र, जन्म की तारीख़ या नाम का अक्षर चुनें। नीचे अभी से दिख रहा है कि कौन सा नक्षत्र कितने गुण देता है।" : "Choose the other one's star, date of birth or name's sound. Below you already see how many gunas each star gives."}</p> : <>
      <Glance hi={hi} lines={starLines(d, KOOT_NAMES, girl ? "girl" : "boy", hi)} />
      <Koots A={A} signs={d.signs} hi={hi} upTo={d.up_to} />
      <div className="wb-card wb-gap"><Table className="wrap" head={hi ? ["और जाँच", "वर", "वधू", "नतीजा"] : ["Also checked", "Groom", "Bride", "Result"]} rows={[
        { key: "rajju", cells: [<b key="b"><Term id="rajju">{hi ? "रज्जु" : "Rajju"}</Term></b>, RAJJU[R.boy - 1][hi ? 0 : 1], RAJJU[R.girl - 1][hi ? 0 : 1], R.dosha ? <Tag key="t" k="bad">{hi ? "एक ही रज्जु: दोष" : "Same: dosha"}</Tag> : <Tag key="t" k="good">{hi ? "अलग: शुभ" : "Different: good"}</Tag>] },
        { key: "vedha", cells: [<b key="b">{hi ? "वेध" : "Vedha"}</b>, say(NAKSHATRA[boy.star], hi), say(NAKSHATRA[bride.star], hi), d.vedha ? <Tag key="t" k="bad">{hi ? "वेध है" : "Vedha"}</Tag> : <Tag key="t" k="good">{hi ? "वेध नहीं" : "None"}</Tag>] },
        { key: "mangal", cells: [<b key="b"><Term id="mangal">{hi ? "मंगल दोष" : "Mangal dosha"}</Term></b>, "–", "–", <span key="t" className="ink">{hi ? "जन्म का समय चाहिए, नक्षत्र से नहीं दिखता" : "Needs the birth time: a star does not show it"}</span>] },
      ]} /></div></>}
      <section className="wb-card wb-gap"><header><h2>{hi ? `${shown === "boy" ? "इस वर" : "इस वधू"} के साथ सब नक्षत्र` : `Every star with this ${shown === "boy" ? "groom" : "bride"}`}</h2>
        {picked && <Switch value={seen} set={setSeen} label={hi ? "किसके साथ" : "With whom"} options={[["boy", hi ? "वर के लिए" : "For the groom"], ["girl", hi ? "वधू के लिए" : "For the bride"]]} />}
        {picked && <Csv hi={hi} name={`${client.name} ${hi ? "नक्षत्र मिलान" : "star matching"}`} rows={() => [[WHO.boy, name(boy)], [WHO.girl, name(bride)], [], ...kootRows(A, d.signs, hi), [], [hi ? "नक्षत्र" : "Star", hi ? "पद" : "Pada", hi ? "राशि" : "Sign", hi ? "वर के लिए" : "For the groom", hi ? "वधू के लिए" : "For the bride"], ...d.with_all.boy.map((x, i) => [say(NAKSHATRA[Math.floor(i / 4)], hi), (i % 4) + 1, sname(Math.floor(i / 9), hi), x.total, d.with_all.girl[i].total])]} />}</header>
        <div className="wb-stars">{NAKSHATRA.map((n, s) => <div key={n.en}><b>{say(n, hi)}</b>{[0, 1, 2, 3].map((p) => { const x = d.with_all[shown][s * 4 + p]; return <i key={p} className={`${toneOf(x.total)}${picked && at(shown === "boy" ? bride : boy) === s * 4 + p ? " on" : ""}${told === s * 4 + p ? " said" : ""}`} title={padaText(s * 4 + p)} onClick={() => setTold(s * 4 + p)}>{x.total}{(x.nadi || x.bhakoot) && <sup>{x.nadi ? (hi ? "ना" : "N") : ""}{x.bhakoot ? (hi ? "भ" : "B") : ""}</sup>}</i>; })}</div>)}</div>
        <Said text={told === null ? undefined : padaText(told)} hi={hi} />
        <p className="wb-hint in">{hi ? "हर नक्षत्र के चार पद, कुल गुण 36 में से। ना: नाड़ी दोष, भ: भकूट दोष। घेरे वाला खाना चुना हुआ पद है।" : "The four padas of each star, gunas out of 36. N: Nadi dosha, B: Bhakoot dosha. The outlined cell is the pada chosen above."}</p></section>
    </div>
  );
}
