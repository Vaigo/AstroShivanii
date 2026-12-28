"use client";
/** One varga read like a chart of its own: degrees, the ruler of each part, yogas, ashtakavarga and the sky of a moment over it. */
import { useState } from "react";
import { PointsGrid, bavHeat, savHeat } from "./Ashtak";
import type { Pick } from "./Chart";
import { birthOf, fmtDate, fmtTime, GRAHAS, HERE_TZ, mod12, nowAt, RELATION, VARGAS, type ChartData, type Graha, type VargaData } from "./data";
import { useChosen } from "./desk";
import { Moment } from "./Gochar";
import { vargaDeepLines } from "./glance";
import { makersOf, POWER, powerOf, SEVEN } from "./read";
import { ChartCard, Csv, G, Glance, gname, say, sname, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { WHY } from "./words";

const vName = (v: string) => v.replace("D", "D-");
const short = (iso: string | null, moon: boolean, hi: boolean) => (iso ? (moon ? fmtTime(iso, hi) : fmtDate(iso, hi)) : "–");

export default function VargaDeep({ client, chart, hi, style, v, setV }: ToolProps & { chart: ChartData; v: string; setV: (v: string) => void }) {
  const tz = HERE_TZ(), { options } = useChosen();
  const [at, setAt] = useState(() => nowAt(tz).slice(0, 14) + "00"), [pick, setPick] = useState<Pick>(null), [how, setHow] = useState<"rashi" | "varga">("rashi");
  const { data, error, busy } = useTool<VargaData>("varga", { birth: birthOf(client), at, at_tz: tz, varga: +v.slice(1) });
  const menu = (
    <div className="wb-chips wb-vargas" role="group" aria-label={hi ? "कौन सा वर्ग" : "Which varga"}>
      {VARGAS.slice(1).map((x) => <button key={x.id} type="button" aria-pressed={x.id === v} title={say(x, hi)} onClick={() => { setV(x.id); setPick(null); }}>{vName(x.id)}<small>{say(x, hi)}</small></button>)}
    </div>
  );
  const mine = data && `D${data.varga}` === v ? data : null;
  if (!mine) return <>{menu}<Wait error={error} hi={hi} /></>;
  const info = VARGAS.find((x) => x.id === v)!, n = mine.varga, name = `${vName(v)} ${say(info, hi)}`, L = mine.lagna.sign_index, P = mine.planets;
  /** Parashara's hora has only two signs, so houses, yogas and points say nothing there. */
  const two = n === 2 && options.d2 === "parashara";
  const signs = Object.fromEntries(GRAHAS.map((g) => [g, P[g].sign_index])) as Record<Graha, number>, degrees = { Lagna: mine.lagna.degrees, ...Object.fromEntries(GRAHAS.map((g) => [g, P[g].degrees])) };
  const retro = Object.fromEntries(GRAHAS.map((g) => [g, P[g].retrograde])), g = pick && "graha" in pick ? pick.graha : null;
  const part = (r: { part: number; ruler: { hi: string; en: string; gentle?: boolean } | null }) => <><b>{r.part}</b>{r.ruler && <> {say(r.ruler, hi)}{r.ruler.gentle !== undefined && <> <Tag k={r.ruler.gentle ? "good" : "bad"}>{r.ruler.gentle ? (hi ? "सौम्य" : "Gentle") : hi ? "क्रूर" : "Harsh"}</Tag></>}</>}</>;
  const why = (x: Graha) => P[x].why.map((w) => say(WHY[w], hi)).join(", ") || "–";
  const head = [hi ? "ग्रह" : "Graha", hi ? "राशि और अंश" : "Sign and degree", ...(two ? [] : [hi ? "भाव" : "House"]), hi ? "किसकी राशि" : "Whose sign", mine.lagna.ruler ? (hi ? "अंश संख्या और देवता" : "Part and its ruler") : hi ? "अंश संख्या" : "Part", ...(two ? [] : [hi ? "बल" : "Strength", hi ? "क्यों" : "Why"])];
  const place = (r: { sign_index: number; dms: string; same_sign: boolean }) => <>{sname(r.sign_index, hi)} <span>{r.dms}</span>{r.same_sign && <> <Tag k="good">{hi ? "राशि कुंडली जैसी" : "As in D-1"}</Tag></>}</>;
  const tones = { good: 0, mixed: 1, hard: 2 }, found = mine.found.filter((y) => !y.silent).sort((a, b) => tones[a.tone] - tones[b.tone]);
  const sky = (x: Graha) => { const r = mine.sky[x]; return how === "rashi" ? { sign: r.sign_index, house: r.house } : { sign: r.varga.sign_index, house: r.varga.house }; };
  const over = Object.fromEntries(GRAHAS.map((x) => [x, sky(x).sign])) as Record<Graha, number>, points = (x: Graha) => { const s = sky(x).sign; return x in mine.ashtak.bav ? `${mine.ashtak.bav[x].points[s]} / ${mine.ashtak.sav[s]}` : `${mine.ashtak.sav[s]}`; };
  const skyHead = [hi ? "ग्रह" : "Graha", hi ? "राशि" : "Sign", hi ? `${vName(v)} का भाव` : `House of ${vName(v)}`, ...(two ? [] : [hi ? "बिंदु (इसी वर्ग के)" : "Points (of this varga)"]), hi ? "यहाँ कौन बैठा है" : "Who is there at birth", hi ? "अपने वर्ग की इस राशि में कब तक" : "In this sign of the varga until"];
  const there = (s: number) => GRAHAS.filter((x) => signs[x] === s);
  return (
    <div className={busy ? "wb-busy" : ""}>
      {menu}
      <Glance hi={hi} lines={vargaDeepLines(mine, chart, info, two, hi)} />
      <div className="wb-split wide-right">
        <ChartCard title={name} client={client} hi={hi} lagna={L} signs={signs} degrees={degrees} retro={retro} style={style} pick={pick} onPick={setPick} showDrishti={!two} label={name} />
        <section className="wb-card"><header><h2>{hi ? `ग्रह ${vName(v)} में` : `The grahas in ${vName(v)}`}</h2><Csv hi={hi} name={`${client.name} ${name}`} rows={() => [[hi ? "ग्रह" : "Graha", hi ? "राशि" : "Sign", hi ? "अंश" : "Degree", hi ? "भाव" : "House", hi ? "किसकी राशि" : "Whose sign", hi ? "अंश संख्या" : "Part", hi ? "देवता" : "Ruler", hi ? "बल" : "Strength"], [hi ? "लग्न" : "Lagna", sname(L, hi), mine.lagna.dms, 1, "", mine.lagna.part, mine.lagna.ruler ? say(mine.lagna.ruler, hi) : "", ""],
          ...GRAHAS.map((x) => [gname(x, hi), sname(P[x].sign_index, hi), P[x].dms, P[x].house, say(RELATION[P[x].relation], hi), P[x].part, P[x].ruler ? say(P[x].ruler!, hi) : "", say(POWER[P[x].level], hi)]), [], ...(two ? [] : [[hi ? "योग" : "Yogas"], ...found.map((y) => [hi ? y.hi : y.en, makersOf(y).map((x) => gname(x, hi)).join(", "), hi ? y.result_hi : y.result_en])])]} /></header>
          <Table className="wrap two vgrid" head={head} on={g} press={(k) => k !== "Lagna" && setPick(g === k ? null : { graha: k as Graha })} rows={[
            { key: "Lagna", cells: [<span key="g" className="wb-g"><i className="wb-dot lag" />{hi ? "लग्न" : "Lagna"}</span>, place(mine.lagna), ...(two ? [] : [1]), "–", part(mine.lagna), ...(two ? [] : ["–", "–"])] },
            ...GRAHAS.map((x) => ({ key: x, cells: [<G key="g" g={x} hi={hi} />, <>{place(P[x])}{P[x].retrograde && x !== "Rahu" && x !== "Ketu" && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>, ...(two ? [] : [P[x].house]), <i key="r" className={`wb-rel ${P[x].relation}`}>{say(RELATION[P[x].relation], hi)}</i>, part(P[x]), ...(two ? [] : [<Tag key="t" k={POWER[P[x].level].k}>{say(POWER[P[x].level], hi)}</Tag>, why(x)])] })),
          ]} />
          <p className="wb-hint in">{mine.lagna.ruler ? (hi ? `हर राशि के ${n === 30 ? "5 असमान" : n} हिस्से होते हैं। संख्या बताती है कि ग्रह कौन से हिस्से में है${n === 30 ? " (30 में से)" : ""}, और नाम उस हिस्से के देवता का है (बृहत् पाराशर होरा)।` : `Each sign has ${n === 30 ? "5 unequal" : n} parts. The number tells which part the graha is in${n === 30 ? " (of 30)" : ""}, the name is the ruler of that part (Brihat Parashara Hora).`) : hi ? `हर राशि के ${n} हिस्से होते हैं। संख्या बताती है कि ग्रह कौन से हिस्से में है।` : `Each sign has ${n} parts. The number tells which part the graha is in.`}{n >= 40 && (hi ? " यह वर्ग जन्म समय के एक-दो मिनट से बदल जाता है, इसलिए समय पक्का हो तभी इस पर भरोसा करें।" : " This varga changes within a minute or two of birth time, so rely on it only when the time is sure.")}</p>
        </section>
      </div>
      {two ? <p className="wb-told idle wb-gap">{hi ? "पाराशर की होरा में केवल कर्क और सिंह राशि होती हैं, इसलिए इसमें योग, अष्टकवर्ग और गोचर नहीं देखे जाते। बारह राशियों वाली होरा चाहिए तो सेटिंग में होरा की पद्धति बदलें।" : "Parashara's hora has only Cancer and Leo, so yogas, ashtakavarga and transits are not read in it. For a hora with all twelve signs, change its method in Settings."}</p> : <>
        <h2 className="wb-sub">{hi ? `${vName(v)} में बने योग (${found.length})` : `Yogas formed in ${vName(v)} (${found.length})`}</h2>
        <ul className="wb-vyogas">{found.map((y) => { const w = POWER[powerOf(y, P)], forms = [...new Set(y.hits.flatMap((h) => (h.form ? [say(h.form, hi)] : [])))]; return (
          <li key={y.id} className={`wb-card ${y.tone}`}><b>{hi ? y.hi : y.en}</b><span>{makersOf(y).map((x) => <G key={x} g={x} hi={hi} />)}{makersOf(y).length > 0 && <Tag k={w.k}>{say(w, hi)}</Tag>}</span><p>{hi ? y.result_hi : y.result_en}</p><details><summary>{hi ? "कैसे बना" : "How it is formed"}</summary><p>{hi ? y.rule_hi : y.rule_en}{forms.length > 0 && ` ${forms.join("; ")}${hi ? "।" : "."}`}</p></details></li>); })}</ul>
        <p className="wb-hint">{hi ? `योग यहाँ ${say(info, hi)} के भावों से गिने हैं, फल को ${info.forHi} के विषय में पढ़ें। चर कारक जन्म कुंडली के ही रहते हैं। बल इसी वर्ग की राशि और भाव से है।` : `The yogas are counted from the houses of the ${info.en}; read their results for ${info.forEn.toLowerCase()}. The chara karakas stay those of the birth chart. Strength is from the sign and house in this varga.`}</p>
        <h2 className="wb-sub">{hi ? `${vName(v)} का अष्टकवर्ग` : `Ashtakavarga of ${vName(v)}`}</h2>
        <div className="wb-card"><PointsGrid lagna={L} hi={hi} rows={[...SEVEN.map((x) => ({ key: x, name: <G key={x} g={x} hi={hi} />, cells: mine.ashtak.bav[x].points, fill: bavHeat })), { key: "sav", name: <b>{hi ? "सर्वाष्टक" : "SAV"}</b>, cells: mine.ashtak.sav, fill: savHeat }]} />
          <p className="wb-hint in">{hi ? "बिंदु इसी वर्ग की राशियों से गिने हैं। राशि के नीचे का अंक इस वर्ग के लग्न से भाव है।" : "The points are counted from the signs of this varga. The number under a sign is its house from the lagna of this varga."}</p></div>
        <h2 className="wb-sub">{hi ? `${vName(v)} पर गोचर` : `Transits over ${vName(v)}`}</h2>
        <Moment {...{ at, setAt, tz, hi }} />
        <div className="wb-chips"><Switch value={how} set={setHow} label={hi ? "गोचर कैसे देखें" : "How to read the transit"} options={[["rashi", hi ? "ग्रह अभी जिस राशि में हैं" : "The signs they are in now"], ["varga", hi ? `उनका अपना ${say(info, true)}` : `Their own ${info.en}`]]} /></div>
        <div className="wb-split wide-right">
          <ChartCard title={hi ? `भीतर जन्म का ${say(info, true)}, बाहर गोचर` : `Birth ${info.en}, sky around it`} client={client} hi={hi} lagna={L} signs={signs} style={style} tapHouses pick={g ? { house: mod12(over[g] - L) + 1 } : null} onPick={setPick} ring={{ signs: over, retro: Object.fromEntries(GRAHAS.map((x) => [x, mine.sky[x].retrograde])), pick: g, onPick: (x) => setPick(x ? { graha: x } : null) }} label={hi ? "जन्म का वर्ग, बाहर गोचर के ग्रह" : "The varga of birth with the transiting grahas around it"} />
          <div className="wb-card"><Table className="wrap two" on={g} press={(k) => setPick(g === k ? null : { graha: k as Graha })} head={skyHead.slice(0, how === "rashi" ? -1 : undefined)} rows={GRAHAS.map((x) => ({ key: x, cells: [<G key="g" g={x} hi={hi} />, <>{sname(sky(x).sign, hi)}{how === "varga" && <> <span>{mine.sky[x].varga.dms}</span></>}</>, sky(x).house, points(x), there(sky(x).sign).length ? <span key="w" className="wb-who">{there(sky(x).sign).map((y) => <G key={y} g={y} hi={hi} />)}</span> : "–", ...(how === "varga" ? [short(mine.sky[x].varga.leaves, true, hi)] : [])] }))} />
            <p className="wb-hint in">{how === "rashi" ? (hi ? `आज शनि या गुरु जिस राशि में हैं, वह राशि जन्म के ${say(info, true)} में कौन सा भाव है और वहाँ कौन बैठा है, यह देखें। बड़े ग्रहों का असर लंबा रहता है।` : `See which house of the birth ${info.en} the present sign of Saturn or Jupiter is, and who sits there. The slow grahas act for long.`) : hi ? `आज के ग्रहों का भी ${say(info, true)} बनाकर उसे जन्म के ${say(info, true)} पर रखा है। यह जल्दी बदलता है, इसलिए पास की तारीख़ें देखने के काम का है।` : `The ${info.en} of the present sky laid over the one at birth. It changes quickly, so it is for looking at near dates.`}</p></div>
        </div></>}
    </div>
  );
}
