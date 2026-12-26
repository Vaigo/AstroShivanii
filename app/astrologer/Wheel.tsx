"use client";
/** The sky as a wheel: houses at their true, unequal size (Placidus), grahas at their true degree. Lagna on the left. */
import { GRAHA, GRAHAS, SIGNS, type Graha } from "./data";

const at = (r: number, deg: number): [number, number] => { const a = ((180 + deg) * Math.PI) / 180; return [+(200 + r * Math.cos(a)).toFixed(2), +(200 - r * Math.sin(a)).toFixed(2)]; };
/** A ring's piece between two angles. */
function slice(r1: number, r2: number, a: number, b: number) {
  const n = Math.max(2, Math.ceil((b - a) / 4)), arc = (r: number) => Array.from({ length: n + 1 }, (_, i) => at(r, a + ((b - a) * i) / n));
  return [...arc(r2), ...arc(r1).reverse()].map((p) => p.join(",")).join(" ");
}

interface Spot { g: Graha; real: number; shown: number; r: number; size: number }
/** The names of one house stay inside it: on one ring when they fit near their own degree, else on two or three. A thin
 * line leads each name back to its degree. */
function place(list: Array<{ g: Graha; real: number }>, a: number, b: number): Spot[] {
  const sorted = [...list].sort((x, y) => x.real - y.real);
  let best: Spot[] = [];
  for (let rings = 1; rings <= 3 && sorted.length; rings++) {
    best = [];
    let far = 0;
    for (let k = 0; k < rings; k++) {
      const mine = sorted.filter((_, i) => i % rings === k), r = [139, 109, 81][k], need = 1500 / r + 5, lo = a + 850 / r, hi = b - 850 / r;
      const gap = mine.length > 1 ? Math.min(need, Math.max(4, (hi - lo) / (mine.length - 1))) : 0, at = mine.map((p) => Math.max(lo, Math.min(hi, p.real)));
      for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + gap);
      if (at.length && at[at.length - 1] > hi) at[at.length - 1] = hi;
      for (let i = at.length - 2; i >= 0; i--) at[i] = Math.min(at[i], at[i + 1] - gap);
      mine.forEach((p, i) => { far = Math.max(far, Math.abs(at[i] - p.real) + (gap && gap < need ? 20 : 0)); best.push({ ...p, shown: at[i], r, size: gap && gap < need ? 15 : 19 }); });
    }
    if (far <= 13) break;
  }
  return best;
}

export default function Wheel({ cusps, planets, hi, lit, pick, onPick, label }: {
  cusps: number[]; planets: Record<Graha, { longitude: number; retrograde: boolean }>; hi: boolean; lit?: number[]; pick?: Graha | null; onPick?: (g: Graha | null) => void; label: string;
}) {
  const from = (lon: number) => (((lon - cusps[0]) % 360) + 360) % 360;
  const edge = (h: number) => (h === 12 ? 360 : from(cusps[h]));
  const spots = cusps.flatMap((_, h) => place(GRAHAS.map((g) => ({ g, real: from(planets[g].longitude) })).filter((p) => p.real >= edge(h) && p.real < edge(h + 1)), edge(h), edge(h + 1)));
  return (
    <svg className="wb-chart wb-wheel" viewBox="-2 -2 404 404" role="img" aria-label={label}>
      {cusps.map((c, i) => { const a = from(c), b = i === 11 ? 360 : from(cusps[i + 1]); return <polygon key={i} className={`wb-house${lit?.includes(i + 1) ? " home" : ""}`} points={slice(46, 166, a, b)} />; })}
      {SIGNS.map((s, i) => { const a = from(i * 30), [x, y] = at(181, a + 15); return <g key={i}><polygon className={`ring${i % 2 ? " odd" : ""}`} points={slice(166, 197, a, a + 30)} /><text className="wb-signno" x={x} y={y + 5} textAnchor="middle" fontSize={14}>{hi ? s.hi : s.en.slice(0, 3)}</text></g>; })}
      <g className="wb-lines">{cusps.map((c, i) => { const [x1, y1] = at(46, from(c)), [x2, y2] = at(166, from(c)); return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} style={i % 3 ? undefined : { strokeWidth: 3 }} />; })}<circle cx={200} cy={200} r={46} /><circle cx={200} cy={200} r={166} /><circle cx={200} cy={200} r={197} /></g>
      {cusps.map((c, i) => { const a = from(c), b = i === 11 ? 360 : from(cusps[i + 1]), [x, y] = at(58, (a + b) / 2); return <text key={i} className="wb-signno" x={x} y={y + 5} textAnchor="middle" fontSize={15}>{i + 1}</text>; })}
      {/* the leads lie under every name, and each name stands on a patch of its house's colour */}
      {spots.map(({ g, real, shown, r }) => { const [x1, y1] = at(166, real), [x2, y2] = at(r + 13, shown); return <path key={g} className="lead" d={`M${x1} ${y1}L${x2} ${y2}`} style={{ stroke: GRAHA[g].ink }} />; })}
      {spots.map(({ g, real, shown, r, size }) => {
        const [x, y] = at(r, shown), [x1, y1] = at(166, real), on = pick === g, house = cusps.findIndex((_, h) => real >= edge(h) && real < edge(h + 1)) + 1;
        return (
          <g key={g} className={`wb-tok${on ? " on" : ""}${onPick ? " tap" : ""}`} onClick={onPick && (() => onPick(on ? null : g))}>
            <circle cx={x1} cy={y1} r={3.4} style={{ fill: GRAHA[g].color }} />
            <circle className={on ? "spot" : `patch${lit?.includes(house) ? " home" : ""}`} cx={x} cy={y} r={on ? 17 : 11} />
            <text x={x} y={y + 6} textAnchor="middle" fontSize={size} style={on ? undefined : { fill: GRAHA[g].ink }}>{hi ? GRAHA[g].shortHi : GRAHA[g].shortEn}{planets[g].retrograde && g !== "Rahu" && g !== "Ketu" && <tspan className="wb-vakri" fontSize={12} dy={-6}>{hi ? "व" : "R"}</tspan>}</text>
          </g>
        );
      })}
    </svg>
  );
}
