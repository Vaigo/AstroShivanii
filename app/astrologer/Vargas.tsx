"use client";
import { useState } from "react";
import Chart from "./Chart";
import { GRAHAS, RELATION, VARGAS, type ChartData, type Graha } from "./data";
import { useChosen } from "./desk";
import { Choose, VARGA_METHODS } from "./Settings";
import { Word } from "./Term";
import { vargaLines } from "./glance";
import { Csv, Dot, G, Glance, gname, PageHead, say, sname, StyleSwitch, Switch, Table, type ToolProps } from "./ui";
import VargaDeep from "./VargaDeep";

export const GROUPS: Array<[string, string, string]> = [["6", "षड्वर्ग", "Shadvarga"], ["7", "सप्तवर्ग", "Saptavarga"], ["10", "दशवर्ग", "Dashavarga"], ["16", "षोडशवर्ग", "Shodashavarga"]];
/** Vaisheshikamsha: the name a graha earns by the number of vargas, from two up, where it is exalted or in its own sign. */
const SIX: Array<[string, string]> = [["किंशुक", "Kimshuka"], ["व्यंजन", "Vyanjana"], ["चामर", "Chamara"], ["छत्र", "Chhatra"], ["कुंडल", "Kundala"], ["मुकुट", "Mukuta"]];
const AMSA: Record<string, Array<[string, string]>> = {
  "6": SIX, "7": SIX,
  "10": [["पारिजात", "Parijata"], ["उत्तम", "Uttama"], ["गोपुर", "Gopura"], ["सिंहासन", "Simhasana"], ["पारावत", "Paravata"], ["देवलोक", "Devaloka"], ["ब्रह्मलोक", "Brahmaloka"], ["शक्रवाहन", "Shakravahana"], ["श्रीधाम", "Shridhama"]],
  "16": [["भेदक", "Bhedaka"], ["कुसुम", "Kusuma"], ["नागपुरुष", "Nagapurusha"], ["कंदुक", "Kanduka"], ["केरल", "Kerala"], ["कल्पवृक्ष", "Kalpavriksha"], ["चंदनवन", "Chandanavana"], ["पूर्णचंद्र", "Purnachandra"], ["उच्चैःश्रवा", "Uchchaishrava"], ["धन्वंतरि", "Dhanvantari"], ["सूर्यकांत", "Suryakanta"], ["विद्रुम", "Vidruma"], ["इंद्रासन", "Indrasana"], ["गोलोक", "Goloka"], ["श्रीवल्लभ", "Shrivallabha"]],
};
export const amsa = (group: string, n: number, hi: boolean) => (n > 1 ? AMSA[group][n - 2][hi ? 0 : 1] : "");

export default function Vargas({ client, chart, hi, style, setStyle, open, deep, into: enter }: ToolProps & { chart: ChartData; open: (v: string) => void; /** the varga read in depth; "" shows them all */ deep: string; into: (v: string) => void }) {
  const [g, setG] = useState<Graha | null>(null);
  const [last, setLast] = useState(deep || "D9");
  const { options } = useChosen(), into = (v: string) => { enter(v); setLast(v); };
  const main = VARGAS.filter((v) => !v.extra), nav = chart.vargas;
  const grid = (list: typeof VARGAS) => (
    <div className="wb-grid">
      {list.map((v) => {
        const c = nav[v.id], method = VARGA_METHODS.find((m) => m.k === v.id.toLowerCase()), how = method?.of.find(([k]) => k !== "parashara" && k === options[method.k]);
        const body = <><span><b>{say(v, hi)}</b><small>{v.id.replace("D", "D-")} · {hi ? v.forHi : v.forEn}{how && <> · <em>{hi ? how[1] : how[2]}</em></>}</small></span><Chart lagna={c.lagna} signs={c.planets} style={style} hi={hi} pick={g ? { graha: g } : null} label={say(v, hi)} small /></>;
        return v.id === "D1" ? <div key={v.id} className="wb-mini">{body}</div> : <button key={v.id} type="button" className="wb-mini" onClick={() => open(v.id)}>{body}</button>;
      })}
    </div>
  );
  const view = <Switch value={deep ? "one" : "all"} set={(x) => (x === "all" ? enter("") : into(last))} label={hi ? "कैसे देखें" : "How to see them"} options={[["all", hi ? "सब वर्ग" : "All vargas"], ["one", hi ? "एक वर्ग गहराई से" : "One in depth"]]} />;
  if (deep) return (
    <section>
      <PageHead term="varga" title={hi ? "एक वर्ग गहराई से" : "One varga in depth"} sub={hi ? "चुने हुए वर्ग को पूरी कुंडली की तरह पढ़ें: ग्रहों के अंश, हर अंश का देवता, योग, अष्टकवर्ग और गोचर।" : "Read the chosen varga as a full chart: degrees, the ruler of each part, yogas, ashtakavarga and transits."}>{view}<StyleSwitch {...{ hi, style, setStyle }} /></PageHead>
      <VargaDeep {...{ client, chart, hi, style, setStyle }} v={deep} setV={into} />
    </section>
  );
  return (
    <section>
      <PageHead term="varga" title={hi ? "वर्ग कुंडलियाँ" : "Vargas"} sub={hi ? "किसी कुंडली को दबाएँ, वह लग्न कुंडली के साथ बड़ी खुलेगी।" : "Press a chart to open it beside the birth chart."}>
        {view}<StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "वर्ग" : "vargas"}`} rows={() => [["", hi ? "लग्न" : "Lagna", ...GRAHAS.map((x) => gname(x, hi))], ...VARGAS.map((v) => [`${v.id.replace("D", "D-")} ${say(v, hi)}`, sname(nav[v.id].lagna, hi), ...GRAHAS.map((x) => sname(nav[v.id].planets[x], hi))]), [], ...GROUPS.map(([k, h, e]) => [`${hi ? "विंशोपक" : "Vimshopaka"} ${hi ? h : e}`, "", ...GRAHAS.map((x) => chart.vimshopaka[x].scores[k])]), [], ...GROUPS.map(([k, h, e]) => [`${hi ? "वैशेषिकांश" : "Vaisheshikamsha"} ${hi ? h : e}`, "", ...GRAHAS.map((x) => { const n = chart.vimshopaka[x].amsas[k]; return `${n} ${amsa(k, n, hi)}`.trim(); })])]} />
      </PageHead>
      <Glance hi={hi} lines={vargaLines(chart, hi)} />
      <details className="wb-card wb-more wb-methods"><summary>{hi ? "वर्ग बनाने का तरीक़ा बदलें" : "Change how the vargas are drawn"}</summary>
        <div>{VARGA_METHODS.map((r) => <label key={r.k}><b>{hi ? r.hi : r.en}</b><Choose row={r} hi={hi} /></label>)}</div>
        <p className="wb-hint in">{hi ? "यह चुनाव आपके अकाउंट में सेव रहता है और हर टूल में चलता है।" : "The choice is saved with your account and used by every tool."}</p>
      </details>
      <div className="wb-chips" role="group" aria-label={hi ? "ग्रह को हर वर्ग में देखें" : "Follow a graha through every varga"}>
        <span>{hi ? "ग्रह को हर वर्ग में देखें:" : "Follow a graha:"}</span>
        {GRAHAS.map((x) => <button key={x} type="button" aria-pressed={g === x} onClick={() => setG(g === x ? null : x)}><Dot g={x} />{gname(x, hi)}</button>)}
      </div>
      <h2 className="wb-sub">{hi ? "षोडश वर्ग" : "The sixteen vargas"}</h2>{grid(main)}
      <h2 className="wb-sub">{hi ? "अन्य वर्ग" : "Other vargas"}</h2>{grid(VARGAS.filter((v) => v.extra))}
      <h2 className="wb-sub"><Word>{hi ? "विंशोपक बल (20 में से)" : "Vimshopaka strength (out of 20)"}</Word></h2>
      <div className="wb-card"><Table className="num" on={g} press={(k) => setG(g === k ? null : (k as Graha))} head={["", ...GROUPS.map(([, h, e]) => (hi ? h : e))]} rows={GRAHAS.map((x) => { const v = chart.vimshopaka[x]; return { key: x, cells: [<G key="g" g={x} hi={hi} />, ...GROUPS.map(([k]) => <div key={k} className="wb-cellbar"><i style={{ width: `${(v.scores[k] / 20) * 100}%` }} className={v.scores[k] >= 15 ? "" : v.scores[k] >= 10 ? "mid" : "weak"} /><b>{v.scores[k].toFixed(2)}</b></div>)] }; })} /></div>
      <h2 className="wb-sub"><Word>{hi ? "वैशेषिकांश" : "Vaisheshikamsha"}</Word></h2>
      <div className="wb-card"><Table className="amsa" on={g} press={(k) => setG(g === k ? null : (k as Graha))} head={["", ...GROUPS.map(([, h, e]) => (hi ? h : e))]} rows={GRAHAS.map((x) => ({ key: x, cells: [<G key="g" g={x} hi={hi} />, ...GROUPS.map(([k]) => { const n = chart.vimshopaka[x].amsas[k]; return <span key={k} className={n > 1 ? "ink" : ""}><b>{n}</b> {amsa(k, n, hi)}</span>; })] }))} />
        <p className="wb-hint in">{hi ? "गिनती: उस समूह के कितने वर्गों में ग्रह उच्च का या अपनी राशि में है। दो से आगे हर गिनती का अपना नाम है।" : "The number: in how many vargas of the group the graha is exalted or in its own sign. From two up each number has its own name."}</p></div>
      <h2 className="wb-sub">{hi ? "हर वर्ग में किसकी राशि में" : "In whose sign, varga by varga"}</h2>
      <div className="wb-card"><Table className="friends" on={g} head={["", ...main.map((v) => v.id.replace("D", "D-"))]} rows={GRAHAS.map((x) => ({ key: x, cells: [<G key="g" g={x} hi={hi} />, ...main.map((v) => { const r = chart.relations[v.id]?.[x]; return <i key={v.id} className={`wb-rel ${r ?? ""}`} title={r && say(RELATION[r], hi)}>{hi ? sname(nav[v.id].planets[x], hi) : sname(nav[v.id].planets[x], hi).slice(0, 3)}</i>; })] }))} />
        <p className="wb-key in">{(["own", "great_friend", "friend", "neutral", "enemy", "great_enemy"] as const).map((r) => <i key={r} className={`wb-rel ${r}`}>{say(RELATION[r], hi)}</i>)}</p>
      </div>
    </section>
  );
}
