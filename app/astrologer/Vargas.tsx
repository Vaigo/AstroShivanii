"use client";
import { useState } from "react";
import Chart from "./Chart";
import { GRAHAS, RELATION, VARGAS, type ChartData, type Graha } from "./data";
import { useChosen } from "./desk";
import { Choose, VARGA_METHODS } from "./Settings";
import { Word } from "./Term";
import { vargaLines } from "./glance";
import { Csv, Dot, G, Glance, gname, PageHead, say, sname, StyleSwitch, Table, type ToolProps } from "./ui";

const GROUPS: Array<[string, string, string]> = [["6", "षड्वर्ग", "Shadvarga"], ["7", "सप्तवर्ग", "Saptavarga"], ["10", "दशवर्ग", "Dashavarga"], ["16", "षोडशवर्ग", "Shodashavarga"]];
const AMSA: Record<string, Record<number, string>> = { // names for the count of good vargas
  "10": { 2: "पारिजात", 3: "उत्तम", 4: "गोपुर", 5: "सिंहासन", 6: "पारावत", 7: "देवलोक", 8: "ब्रह्मलोक", 9: "शक्रवाहन", 10: "श्रीधाम" },
};
const AMSA_EN: Record<number, string> = { 2: "Parijata", 3: "Uttama", 4: "Gopura", 5: "Simhasana", 6: "Paravata", 7: "Devaloka", 8: "Brahmaloka", 9: "Shakravahana", 10: "Shridhama" };

export default function Vargas({ client, chart, hi, style, setStyle, open }: ToolProps & { chart: ChartData; open: (v: string) => void }) {
  const [g, setG] = useState<Graha | null>(null);
  const { options } = useChosen();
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
  return (
    <section>
      <PageHead term="varga" title={hi ? "वर्ग कुंडलियाँ" : "Vargas"} sub={hi ? "किसी कुंडली को दबाएँ, वह लग्न कुंडली के साथ बड़ी खुलेगी।" : "Press a chart to open it beside the birth chart."}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "वर्ग" : "vargas"}`} rows={() => [["", hi ? "लग्न" : "Lagna", ...GRAHAS.map((x) => gname(x, hi))], ...VARGAS.map((v) => [`${v.id.replace("D", "D-")} ${say(v, hi)}`, sname(nav[v.id].lagna, hi), ...GRAHAS.map((x) => sname(nav[v.id].planets[x], hi))]), [], ...GROUPS.map(([k, h, e]) => [`${hi ? "विंशोपक" : "Vimshopaka"} ${hi ? h : e}`, "", ...GRAHAS.map((x) => chart.vimshopaka[x].scores[k])])]} />
      </PageHead>
      <Glance hi={hi} lines={vargaLines(chart, hi)} />
      <details className="wb-card wb-more wb-methods"><summary>{hi ? "वर्ग बनाने की पद्धति बदलें" : "Change how the vargas are drawn"}</summary>
        <div>{VARGA_METHODS.map((r) => <label key={r.k}><b>{hi ? r.hi : r.en}</b><Choose row={r} hi={hi} /></label>)}</div>
        <p className="wb-hint in">{hi ? "यह चुनाव आपके खाते में सेव रहता है और हर टूल में चलता है।" : "The choice is saved with your account and used by every tool."}</p>
      </details>
      <div className="wb-chips" role="group" aria-label={hi ? "ग्रह को हर वर्ग में देखें" : "Follow a graha through every varga"}>
        <span>{hi ? "ग्रह को हर वर्ग में देखें:" : "Follow a graha:"}</span>
        {GRAHAS.map((x) => <button key={x} type="button" aria-pressed={g === x} onClick={() => setG(g === x ? null : x)}><Dot g={x} />{gname(x, hi)}</button>)}
      </div>
      <h2 className="wb-sub">{hi ? "षोडश वर्ग" : "The sixteen vargas"}</h2>{grid(main)}
      <h2 className="wb-sub">{hi ? "अन्य वर्ग" : "Other vargas"}</h2>{grid(VARGAS.filter((v) => v.extra))}
      <h2 className="wb-sub"><Word>{hi ? "विंशोपक बल (20 में से)" : "Vimshopaka strength (out of 20)"}</Word></h2>
      <div className="wb-card"><Table className="num" on={g} press={(k) => setG(g === k ? null : (k as Graha))} head={["", ...GROUPS.map(([, h, e]) => (hi ? h : e)), hi ? "अपने या उच्च वर्ग (10 में)" : "Own or exalted (of 10)"]} rows={GRAHAS.map((x) => { const v = chart.vimshopaka[x], n = v.amsas["10"]; return { key: x, cells: [<G key="g" g={x} hi={hi} />, ...GROUPS.map(([k]) => <div key={k} className="wb-cellbar"><i style={{ width: `${(v.scores[k] / 20) * 100}%` }} className={v.scores[k] >= 15 ? "" : v.scores[k] >= 10 ? "mid" : "weak"} /><b>{v.scores[k].toFixed(2)}</b></div>), <>{n}{n > 1 && ` · ${hi ? AMSA["10"][n] : AMSA_EN[n]}`}</>] }; })} /></div>
      <h2 className="wb-sub">{hi ? "हर वर्ग में किसकी राशि में" : "In whose sign, varga by varga"}</h2>
      <div className="wb-card"><Table className="friends" on={g} head={["", ...main.map((v) => v.id.replace("D", "D-"))]} rows={GRAHAS.map((x) => ({ key: x, cells: [<G key="g" g={x} hi={hi} />, ...main.map((v) => { const r = chart.relations[v.id]?.[x]; return <i key={v.id} className={`wb-rel ${r ?? ""}`} title={r && say(RELATION[r], hi)}>{hi ? sname(nav[v.id].planets[x], hi) : sname(nav[v.id].planets[x], hi).slice(0, 3)}</i>; })] }))} />
        <p className="wb-key in">{(["own", "great_friend", "friend", "neutral", "enemy", "great_enemy"] as const).map((r) => <i key={r} className={`wb-rel ${r}`}>{say(RELATION[r], hi)}</i>)}</p>
      </div>
    </section>
  );
}
