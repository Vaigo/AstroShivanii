"use client";
import { useState } from "react";
import { birthOf, type ChartData, type Client, fmtDate, GRAHAS, nowAt, running, SIGN_LORD, type Graha, type MilanData } from "./data";
import { KOOT_NAMES, kootRows, Koots, RAJJU } from "./Koots";
import { MilanMany, useMatches } from "./MilanMany";
import StarMatch from "./StarMatch";
import { Term } from "./Term";
import { milanLines } from "./glance";
import { ChartCard, Csv, Dot, Glance, gname, PageHead, SendText, sname, StyleSwitch, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";

/** Everything checked besides the eight kootas: the name, the groom's side, the bride's side, the result. */
export function milanFacts(data: MilanData, one: ChartData, two: ChartData, at: string, hi: boolean) {
  const M = data.full.mangal_dosha;
  const mang = (m: typeof M.person1) => (m.has_mangal_dosha ? <Tag k="bad">{hi ? "मंगल दोष है" : "Mangal dosha"}</Tag> : m.manglik_from_lagna || m.manglik_from_moon ? <Tag k="mid">{hi ? "है, पर कट गया" : "Present, cancelled"}</Tag> : <Tag k="good">{hi ? "नहीं है" : "None"}</Tag>);
  const R = data.rajju, P = data.papa;
  const dasha = (c: ChartData) => { const m = c.dasha.maha[running(c.dasha.maha, at)], a = m?.antardashas?.find((x) => x.start_time <= at && at < x.end_time); return m ? <><Dot g={m.lord} />{gname(m.lord, hi)}{a && ` / ${gname(a.lord, hi)}`} <span>{hi ? `${fmtDate((a ?? m).end_time, hi)} तक` : `until ${fmtDate((a ?? m).end_time, hi)}`}</span></> : "–"; };
  const seventh = (c: ChartData) => { const s = (c.lagna.sign_index + 6) % 12, l = SIGN_LORD[s], inn = GRAHAS.filter((g) => c.planets[g].house === 7); return `${sname(s, hi)}, ${hi ? "स्वामी" : "lord"} ${gname(l, hi)} ${hi ? `भाव ${c.planets[l].house} में` : `in house ${c.planets[l].house}`}${inn.length ? `; ${hi ? "यहाँ" : "here"} ${inn.map((g) => gname(g, hi)).join(", ")}` : ""}`; };
  const facts: Array<[string, React.ReactNode, React.ReactNode, React.ReactNode]> = [
    [hi ? "मंगल दोष" : "Mangal dosha", <>{mang(M.person1)} <span>{hi ? `लग्न से ${M.person1.mars_house}, चंद्र से ${M.person1.mars_house_from_moon}` : `${M.person1.mars_house} from lagna, ${M.person1.mars_house_from_moon} from Moon`}</span></>, <>{mang(M.person2)} <span>{hi ? `लग्न से ${M.person2.mars_house}, चंद्र से ${M.person2.mars_house_from_moon}` : `${M.person2.mars_house} from lagna, ${M.person2.mars_house_from_moon} from Moon`}</span></>, M.mutual_cancellation ? (hi ? "दोनों में है, आपस में कटता है" : "Both have it: cancels") : M.person1.has_mangal_dosha !== M.person2.has_mangal_dosha ? <Tag k="bad">{hi ? "एक में है" : "Only one"}</Tag> : <Tag k="good">{hi ? "ठीक" : "Fine"}</Tag>],
    [hi ? "रज्जु" : "Rajju", RAJJU[R.person1_rajju_group - 1][hi ? 0 : 1], RAJJU[R.person2_rajju_group - 1][hi ? 0 : 1], R.rajju_dosha ? <Tag k="bad">{hi ? "एक ही रज्जु: दोष" : "Same: dosha"}</Tag> : <Tag k="good">{hi ? "अलग: शुभ" : "Different: good"}</Tag>],
    [hi ? "वेध" : "Vedha", hi ? one.planets.Moon.nakshatra.name_hi : one.planets.Moon.nakshatra.name, hi ? two.planets.Moon.nakshatra.name_hi : two.planets.Moon.nakshatra.name, R.vedha_dosha ? <Tag k="bad">{hi ? "वेध है" : "Vedha"}</Tag> : <Tag k="good">{hi ? "वेध नहीं" : "None"}</Tag>],
    [hi ? "पाप साम्य" : "Papa samya", ...([P.person1, P.person2].map((p, i) => <span key={i} className="ink">{p.papa_score}{p.malefic_placements.length > 0 && <span> ({p.malefic_placements.map((m) => `${gname(m.planet, hi)} ${m.house}`).join(", ")})</span>}</span>) as [React.ReactNode, React.ReactNode]), hi ? `अंतर ${Math.abs(P.person1.papa_score - P.person2.papa_score)}` : `Difference ${Math.abs(P.person1.papa_score - P.person2.papa_score)}`],
    [hi ? "सातवाँ भाव" : "7th house", seventh(one), seventh(two), ""],
    [hi ? "अभी की दशा" : "Running dasha", dasha(one), dasha(two), ""],
  ];
  return facts;
}
/** Why a Mangal dosha is taken as cancelled, or as mild: a line for each side that has one. */
export const whyCut = (data: MilanData, hi: boolean) => [data.full.mangal_dosha.person1, data.full.mangal_dosha.person2].flatMap((m, i) => {
  if (!(m.manglik_from_lagna || m.manglik_from_moon) || !m.cancellations.length) return [];
  const cut = !m.has_mangal_dosha, list = (hi ? m.cancellations_hi : m.cancellations).slice(0, cut ? 1 : undefined).join("; ").replace(/ — /g, ": ");
  return [hi ? `${i ? "वधू" : "वर"} का मंगल दोष ${cut ? "कटने" : "हल्का मानने"} का कारण: ${list}` : `Why the ${i ? "bride's" : "groom's"} Mangal dosha is ${cut ? "cancelled" : "held to be mild"}: ${list}`];
});
export const milanSigns = (one: ChartData, two: ChartData) => ({ boy: one.planets.Moon.sign_index, girl: two.planets.Moon.sign_index });

type From = "charts" | "many" | "stars";
/** `aim`: "" two charts, "with:<id>" two charts with this one, "many" all the proposals, "stars" without a birth time. */
export default function Milan({ client, clients, chart, hi, style, setStyle, aim, go, save }: ToolProps & { chart: ChartData; clients: Client[]; aim: string; go: (tool: string, aim?: string) => void; save: React.ComponentProps<typeof MilanMany>["save"] }) {
  const others = clients.filter((c) => c.id !== client.id);
  const [picked, setPicked] = useState({ aim: "", id: "" }), otherId = picked.id && picked.aim === aim ? picked.id : aim.startsWith("with:") ? aim.slice(5) : "", setOther = (id: string) => setPicked({ aim, id });
  const [kept, keep] = useMatches(client.id), { girl } = kept, setGirl = (g: boolean) => keep({ girl: g }); // is the open chart the bride's?
  const from: From = aim === "many" || aim === "stars" ? aim : "charts", setFrom = (f: From) => go("milan", f === "charts" ? "" : f);
  const other = others.find((c) => c.id === otherId) ?? null;
  const boy = girl ? other : client, bride = girl ? client : other;
  const { data, error, busy } = useTool<MilanData>("milan", other ? { boy: birthOf(boy!), girl: birthOf(bride!) } : null);
  const second = useTool<ChartData>("chart", other ? birthOf(other) : null);
  const pickers = (
    <div className="wb-couple">
      <div className="wb-card"><small>{girl ? (hi ? "वधू" : "Bride") : hi ? "वर" : "Groom"}</small><b>{client.name}</b><span>{fmtDate(client.dob, hi)}, {client.tob}</span></div>
      <button type="button" className="wb-get" onClick={() => setGirl(!girl)}>{hi ? "वर-वधू बदलें" : "Swap"}</button>
      <label className="wb-card"><small>{girl ? (hi ? "वर" : "Groom") : hi ? "वधू" : "Bride"}</small>
        <select value={other?.id ?? ""} onChange={(e) => setOther(e.target.value)}><option value="" disabled>{hi ? "सेव कुंडलियों में से चुनें" : "Choose from saved charts"}</option>{others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <span>{other ? `${fmtDate(other.dob, hi)}, ${other.tob}` : others.length ? "" : hi ? "पहले ‘नई कुंडली’ से दूसरी कुंडली सेव करें।" : "Save the second chart with ‘New chart’ first."}</span></label>
    </div>
  );
  const title = hi ? "कुंडली मिलान" : "Matching";
  const ways = <Switch value={from} set={setFrom} label={hi ? "किससे मिलाएँ" : "Match from"} options={[["charts", hi ? "दो कुंडलियाँ" : "Two charts"], ["many", hi ? "कई रिश्ते" : "Many proposals"], ["stars", hi ? "नक्षत्र, तारीख़ या नाम" : "Star, date or name"]]} />;
  if (from === "stars") return <section><PageHead term="koota" title={title} sub={hi ? "जब किसी एक का जन्म समय न पता हो।" : "For when one of the birth times is not known."}>{ways}</PageHead><StarMatch {...{ client, chart, girl, hi }} swap={() => setGirl(!girl)} /></section>;
  if (from === "many") return <section><PageHead term="koota" title={title} sub={hi ? "एक के लिए आए सारे रिश्ते एक साथ: किसे पहले देखना है।" : "All the proposals for one person at once: whom to look at first."}>{ways}</PageHead><MilanMany {...{ client, others, kept, keep, hi, save }} open={(id) => go("milan", `with:${id}`)} /></section>;
  if (!other) return <section><PageHead title={title} sub={hi ? "दूसरी कुंडली चुनें।" : "Choose the second chart."}>{ways}</PageHead>{pickers}<section className="wb-card wb-ahead"><header><h2>{hi ? "चुनते ही यहाँ दिखेगा" : "What you will see here"}</h2></header><ul>{(hi ? ["36 गुण, आठों कूट के अंक और उनकी वजह", "दोनों का मंगल दोष, और कहाँ कट जाता है", "नाड़ी, भकूट, रज्जु और वेध", "दोनों कुंडलियाँ आमने-सामने, सातवें भाव के साथ"] : ["36 gunas, the points of the eight kootas and why", "Mangal dosha of both, and where it is cancelled", "Nadi, Bhakoot, Rajju and Vedha", "Both charts side by side, with the seventh house"]).map((x) => <li key={x}>{x}</li>)}</ul></section><p className="wb-hint">{hi ? "दूसरे का जन्म समय नहीं पता? ऊपर ‘नक्षत्र, तारीख़ या नाम’ चुनें।" : "The other birth time is not known? Choose ‘Star, date or name’ above."}</p></section>;
  if (!data || !second.data || busy) return <section><PageHead title={title}>{ways}</PageHead>{pickers}<Wait error={error || second.error} hi={hi} /></section>;
  const A = data.full.ashtakoot, one = girl ? second.data : chart, two = girl ? chart : second.data;
  const signs = milanSigns(one, two), facts = milanFacts(data, one, two, nowAt(client.tz), hi);
  const M = data.full.mangal_dosha, [his, hers] = [M.person1.has_mangal_dosha, M.person2.has_mangal_dosha];
  const mangal = M.mutual_cancellation ? (hi ? "दोनों में है, आपस में कटता है" : "both have it, it cancels out") : his && hers ? (hi ? "दोनों में है" : "both have it") : his ? (hi ? "सिर्फ़ वर में है" : "only the groom has it") : hers ? (hi ? "सिर्फ़ वधू में है" : "only the bride has it") : hi ? "नहीं है" : "none";
  const message = [`*${title}*`, `${hi ? "वर" : "Groom"}: ${boy!.name}`, `${hi ? "वधू" : "Bride"}: ${bride!.name}`, "", `*${hi ? `36 में से ${A.total} गुण` : `${A.total} of 36 gunas`}*`,
    kootRows(A, signs, hi).slice(1, -1).map((r) => `${r[0]} ${r[3]}/${r[4]}`).join(", "), `${hi ? "मंगल दोष" : "Mangal dosha"}: ${mangal}`].join("\n");
  const chartOf = (c: ChartData, who: Client, t: string) => <ChartCard title={`${t}: ${who.name}`} client={who} hi={hi} lagna={c.lagna.sign_index} signs={Object.fromEntries(GRAHAS.map((g) => [g, c.planets[g].sign_index])) as Record<Graha, number>} degrees={{ Lagna: c.lagna.degrees, ...Object.fromEntries(GRAHAS.map((g) => [g, c.planets[g].degrees])) }} style={style} label={t} />;
  return (
    <section>
      <PageHead term="koota" title={title} sub={`${boy!.name} · ${bride!.name}`}>{ways}<StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${boy!.name} ${bride!.name} ${hi ? "मिलान" : "matching"}`} rows={() => kootRows(A, signs, hi)} />
        <SendText hi={hi} text={message} />
      </PageHead>
      {aim.startsWith("with:") && <p className="wb-backto"><button type="button" className="wb-link" onClick={() => go("milan", "many")}>{hi ? "सारे रिश्तों की लिस्ट पर लौटें" : "Back to all the proposals"}</button></p>}
      {pickers}
      <Glance hi={hi} lines={milanLines(data, KOOT_NAMES, hi)} />
      <Koots A={A} signs={signs} hi={hi} />
      <div className="wb-card wb-gap"><Table className="wrap" head={hi ? ["और जाँच", "वर", "वधू", "नतीजा"] : ["Also checked", "Groom", "Bride", "Result"]} rows={facts.map(([k, a, b, c], i) => ({ key: k, cells: [<b key="b"><Term id={["mangal", "rajju", "", "papasamya"][i] ?? ""}>{k}</Term></b>, a, b, c] }))} /></div>
      {whyCut(data, hi).map((t) => <p key={t} className="wb-hint">{t}</p>)}
      <div className="wb-pair">{chartOf(one, boy!, hi ? "वर" : "Groom")}{chartOf(two, bride!, hi ? "वधू" : "Bride")}</div>
    </section>
  );
}
