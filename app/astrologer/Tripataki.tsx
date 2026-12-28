"use client";
/** Tripataki chakra of the year: the grahas walked on from birth, set around a lattice of lines, and what strikes the Moon and the lagna. */
import { useState } from "react";
import { fmtDate, GRAHA, GRAHAS, mod12, type Client, type Graha, type VarshData } from "./data";
import { isHard, muddaOf, vedhaSays, type Flagged } from "./chakras";
import { ChartCard, Dot, G, gname, say, sname, Table, Tag } from "./ui";
import { Word } from "./Term";

const A = 84, E = 2 * A;
/** The twelve flags from the lagna's, above in the middle, against the clock. */
const FLAG: Array<[number, number]> = [[0, -E], [-A, -E], [-E, -A], [-E, 0], [-E, A], [-A, E], [0, E], [A, E], [E, A], [E, 0], [E, -A], [A, -E]];
const LINES: Array<[number, number]> = [[1, 5], [0, 6], [11, 7], [2, 10], [3, 9], [4, 8], [0, 3], [3, 6], [6, 9], [9, 0], [1, 2], [4, 5], [7, 8], [10, 11], [1, 8], [11, 4], [2, 7], [5, 10]];
const line = ([a, b]: [number, number]) => `M${FLAG[a].join(" ")}L${FLAG[b].join(" ")}`;

export default function Tripataki({ d, client, hi }: { d: VarshData; client: Client; hi: boolean }) {
  const t = d.tripataki, L = d.lagna.sign_index, flagOf = (sign: number) => mod12(sign - L);
  const [on, setOn] = useState<Flagged>("Moon"), home = on === "Lagna" ? 0 : flagOf(t.signs.Moon);
  const name = (x: Flagged) => (x === "Moon" ? gname("Moon", hi) : hi ? "वर्ष लग्न" : "Year lagna");
  const names = (l: Graha[]) => (l.length ? l.map((g) => <span key={g} className="wb-g in"><Dot g={g} /><b className={isHard(g) ? "down" : "up"}>{gname(g, hi)}</b></span>) : <span>{hi ? "कोई नहीं" : "none"}</span>);
  const strikers = GRAHAS.filter((g) => t.strikes.Moon.includes(g) || t.strikes.Lagna.includes(g));
  const lattice = (
    <svg className="wb-chart wb-square wb-flags" viewBox="-264 -252 528 504" role="img" aria-label={hi ? "त्रिपताकी चक्र" : "Tripataki chakra"}>
      {LINES.map((l) => <path key={l.join()} className="lattice" d={line(l)} />)}
      {LINES.filter((l) => l.includes(home)).map((l) => <path key={l.join()} className={`lattice lit${t.strikes[on].some((g) => l.includes(flagOf(t.signs[g]))) ? " struck" : ""}`} d={line(l)} />)}
      {FLAG.map(([x, y], n) => {
        const sign = mod12(L + n), here = GRAHAS.filter((g) => flagOf(t.signs[g]) === n), up = y === -E, down = y === E, side = up || down ? 0 : x < 0 ? -1 : 1, per = side ? 3 : 4, size = here.length > per ? 18 : hi ? 23 : 20, rows = Math.ceil(here.length / per);
        const at = (i: number): [number, number] => { const row = Math.floor(i / per), mine = Math.min(per, here.length - row * per), dx = size + (hi ? 3 : 7); return side ? [x + side * (12 + size / 2 + (side < 0 ? mine - 1 - (i % per) : i % per) * dx), y + 16 + row * (size + 2)] : [x + ((i % per) - (mine - 1) / 2) * dx, up ? y - 42 - (rows - 1 - row) * (size + 2) : y + 44 + row * (size + 2)]; };
        return (
          <g key={n}>
            <circle className={`flag${n === home ? " home" : ""}`} cx={x} cy={y} r={n === home ? 7 : 4} />
            <text className={n === 0 ? "sign first" : "sign"} x={side ? x + side * 12 : x} y={side ? y - 3 : up ? y - 13 : y + 26} textAnchor={side ? (side < 0 ? "end" : "start") : "middle"} fontSize={hi ? 19 : 18}>{hi ? sname(sign, hi) : sname(sign, hi).slice(0, 3)}</text>
            {here.map((g, i) => { const [gx, gy] = at(i); return <g key={g} className="wb-tok"><text x={gx} y={gy + size * 0.36} textAnchor="middle" fontSize={size} style={{ fill: GRAHA[g].ink }}>{hi ? GRAHA[g].shortHi : GRAHA[g].shortEn}</text></g>; })}
          </g>
        );
      })}
    </svg>
  );
  return (
    <>
      <h2 className="wb-sub"><Word>{hi ? "त्रिपताकी चक्र" : "Tripataki chakra"}</Word></h2>
      <div className="wb-split">
        <ChartCard title={hi ? `त्रिपताकी, ${t.running}वाँ साल` : `Tripataki, year ${t.running} of life`} client={client} hi={hi} lagna={L} signs={t.signs} style="north" label="" draw={lattice}>
          <p className="wb-key in"><i className="home" />{name(on)}<i className="struck" />{hi ? "वेध की रेखा" : "Line of a strike"}</p>
        </ChartCard>
        <div className="wb-stack">
          <section className="wb-card">
            <Table className="wrap wb-inside" on={on} press={(k) => setOn(k as Flagged)} head={hi ? ["किस पर", "किसका वेध", "फल", "साथ में"] : ["On", "Struck by", "Result", "With it"]} rows={(["Moon", "Lagna"] as const).map((x) => { const w = vedhaSays(t.strikes[x]); return { key: x, cells: [<span key="n">{name(x)}<small className="wb-role">{sname(x === "Moon" ? t.signs.Moon : L, hi)}</small></span>, names(t.strikes[x]), <Tag key="t" k={w.k}>{say(w, hi)}</Tag>, names(t.beside[x])] }; })} />
            <p className="wb-hint in">{hi ? "शुभ ग्रह का वेध साल में सहारा देता है, पाप ग्रह का वेध भाग-दौड़ और मन का खिंचाव। दोनों हों तो फल मिला-जुला।" : "A benefic's strike supports the year, a malefic's brings running about and a strained mind. With both, the result is mixed."}</p>
          </section>
          {strikers.length > 0 && <section className="wb-card">
            <Table className="wrap" head={hi ? ["वेध करने वाला", "किस पर", "अपनी मुद्दा दशा"] : ["Who strikes", "On", "Its own Mudda dasha"]} rows={strikers.map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, (["Moon", "Lagna"] as const).filter((x) => t.strikes[x].includes(g)).map(name).join(", "), muddaOf(d, g).map((p) => <span key={p.start_date} className="wb-line"><span className="nw">{fmtDate(p.start_date, hi)} –</span> <span className="nw">{fmtDate(p.end_date, hi)}</span></span>)] }))} />
            <p className="wb-hint in">{hi ? "वेध का असर ज़्यादातर उसी ग्रह की मुद्दा दशा में दिखता है। यह फल सामान्य है, वर्षेश और मुंथा से मिलाकर पढ़ें।" : "A strike mostly shows in the Mudda dasha of the graha that strikes. This is a general reading: weigh it with the year lord and the muntha."}</p>
          </section>}
          <details className="wb-card wb-more"><summary>{hi ? "ग्रह कहाँ से कहाँ आए" : "From where to where the grahas walked"}</summary>
            <Table head={hi ? ["ग्रह", "जन्म राशि", "इस साल"] : ["Graha", "Sign at birth", "This year"]} rows={GRAHAS.map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, sname(d.natal[g], hi), sname(t.signs[g], hi)] }))} />
            <p className="wb-hint in">{hi ? "चलते साल की गिनती में चंद्र को 9 से, मंगल, राहु और केतु को 6 से और बाक़ी को 4 से भाग देते हैं। जो बचे, ग्रह अपनी राशि से उतनी राशि आगे आता है, राहु और केतु पीछे।" : "The number of the running year is divided by 9 for the Moon, by 6 for Mars, Rahu and Ketu, by 4 for the others. The graha comes that many signs on from its own, counting its own as the first; Rahu and Ketu go backwards."}</p></details>
        </div>
      </div>
    </>
  );
}
