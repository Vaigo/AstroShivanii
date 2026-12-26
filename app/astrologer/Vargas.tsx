"use client";
import { useState } from "react";
import Chart from "./Chart";
import { GRAHAS, RELATION, VARGAS, type ChartData, type Graha } from "./data";
import { Csv, Dot, G, gname, PageHead, say, sname, StyleSwitch, Switch, Table, type ToolProps } from "./ui";

const GROUPS: Array<[string, string, string]> = [["6", "षड्वर्ग", "Shadvarga"], ["7", "सप्तवर्ग", "Saptavarga"], ["10", "दशवर्ग", "Dashavarga"], ["16", "षोडशवर्ग", "Shodashavarga"]];
const AMSA: Record<string, Record<number, string>> = { // names for the count of good vargas
  "10": { 2: "पारिजात", 3: "उत्तम", 4: "गोपुर", 5: "सिंहासन", 6: "पारावत", 7: "देवलोक", 8: "ब्रह्मलोक", 9: "शक्रवाहन", 10: "श्रीधाम" },
};
const AMSA_EN: Record<number, string> = { 2: "Parijata", 3: "Uttama", 4: "Gopura", 5: "Simhasana", 6: "Paravata", 7: "Devaloka", 8: "Brahmaloka", 9: "Shakravahana", 10: "Shridhama" };

export default function Vargas({ client, chart, hi, style, setStyle, open }: ToolProps & { chart: ChartData; open: (v: string) => void }) {
  const [g, setG] = useState<Graha | null>(null);
  const [hora, setHora] = useState<"D2" | "D2U">("D2");
  const main = VARGAS.filter((v) => !v.extra), nav = chart.vargas;
  const grid = (list: typeof VARGAS) => (
    <div className="wb-grid">
      {list.map((v) => {
        const c = nav[v.id === "D2" ? hora : v.id];
        const body = <><span><b>{say(v, hi)}</b><small>{v.id.replace("D", "D-")} · {hi ? v.forHi : v.forEn}</small></span><Chart lagna={c.lagna} signs={c.planets} style={style} hi={hi} pick={g ? { graha: g } : null} label={say(v, hi)} small /></>;
        return v.id === "D1" ? <div key={v.id} className="wb-mini">{body}</div> : <button key={v.id} type="button" className="wb-mini" onClick={() => open(v.id)}>{body}</button>;
      })}
    </div>
  );
  return (
    <section>
      <PageHead title={hi ? "वर्ग कुंडलियाँ" : "Vargas"} sub={hi ? "किसी कुंडली को दबाएँ, वह लग्न कुंडली के साथ बड़ी खुलेगी।" : "Press a chart to open it beside the birth chart."}>
        <Switch value={hora} set={setHora} label={hi ? "होरा" : "Hora"} options={[["D2", hi ? "पाराशर होरा" : "Parashara hora"], ["D2U", hi ? "उमा-शंभु होरा" : "Uma-Shambhu hora"]]} />
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "वर्ग" : "vargas"}`} rows={() => [["", hi ? "लग्न" : "Lagna", ...GRAHAS.map((x) => gname(x, hi))], ...VARGAS.map((v) => [`${v.id.replace("D", "D-")} ${say(v, hi)}`, sname(nav[v.id].lagna, hi), ...GRAHAS.map((x) => sname(nav[v.id].planets[x], hi))]), [], ...GROUPS.map(([k, h, e]) => [`${hi ? "विंशोपक" : "Vimshopaka"} ${hi ? h : e}`, "", ...GRAHAS.map((x) => chart.vimshopaka[x].scores[k])])]} />
      </PageHead>
      <div className="wb-chips" role="group" aria-label={hi ? "ग्रह को हर वर्ग में देखें" : "Follow a graha through every varga"}>
        <span>{hi ? "ग्रह को हर वर्ग में देखें:" : "Follow a graha:"}</span>
        {GRAHAS.map((x) => <button key={x} type="button" aria-pressed={g === x} onClick={() => setG(g === x ? null : x)}><Dot g={x} />{gname(x, hi)}</button>)}
      </div>
      <h2 className="wb-sub">{hi ? "षोडश वर्ग" : "The sixteen vargas"}</h2>{grid(main)}
      <h2 className="wb-sub">{hi ? "अन्य वर्ग" : "Other vargas"}</h2>{grid(VARGAS.filter((v) => v.extra))}
      <h2 className="wb-sub">{hi ? "विंशोपक बल (20 में से)" : "Vimshopaka strength (out of 20)"}</h2>
      <div className="wb-card"><Table className="num" on={g} press={(k) => setG(g === k ? null : (k as Graha))} head={["", ...GROUPS.map(([, h, e]) => (hi ? h : e)), hi ? "अपने या उच्च वर्ग (10 में)" : "Own or exalted (of 10)"]} rows={GRAHAS.map((x) => { const v = chart.vimshopaka[x], n = v.amsas["10"]; return { key: x, cells: [<G key="g" g={x} hi={hi} />, ...GROUPS.map(([k]) => <div key={k} className="wb-cellbar"><i style={{ width: `${(v.scores[k] / 20) * 100}%` }} className={v.scores[k] >= 15 ? "" : v.scores[k] >= 10 ? "mid" : "weak"} /><b>{v.scores[k].toFixed(2)}</b></div>), <>{n}{n > 1 && ` · ${hi ? AMSA["10"][n] : AMSA_EN[n]}`}</>] }; })} /></div>
      <h2 className="wb-sub">{hi ? "हर वर्ग में किसकी राशि में" : "In whose sign, varga by varga"}</h2>
      <div className="wb-card"><Table className="friends" on={g} head={["", ...main.map((v) => v.id.replace("D", "D-"))]} rows={GRAHAS.map((x) => ({ key: x, cells: [<G key="g" g={x} hi={hi} />, ...main.map((v) => { const r = chart.relations[v.id]?.[x]; return <i key={v.id} className={`wb-rel ${r ?? ""}`} title={r && say(RELATION[r], hi)}>{hi ? sname(nav[v.id].planets[x], hi) : sname(nav[v.id].planets[x], hi).slice(0, 3)}</i>; })] }))} />
        <p className="wb-key in">{(["own", "great_friend", "friend", "neutral", "enemy", "great_enemy"] as const).map((r) => <i key={r} className={`wb-rel ${r}`}>{say(RELATION[r], hi)}</i>)}</p>
      </div>
    </section>
  );
}
