"use client";
import { DRISHTI, GRAHA, GRAHAS, SIGNS, type Graha } from "./data";

type Pt = [number, number];
interface Token { key: string; text: string; graha?: Graha; mark?: boolean }
export type Pick = { graha: Graha } | { house: number } | null;

const POLY: Record<number, Pt[]> = {
  1: [[200, 0], [300, 100], [200, 200], [100, 100]], 2: [[0, 0], [200, 0], [100, 100]], 3: [[0, 0], [100, 100], [0, 200]],
  4: [[0, 200], [100, 100], [200, 200], [100, 300]], 5: [[0, 200], [100, 300], [0, 400]], 6: [[0, 400], [100, 300], [200, 400]],
  7: [[100, 300], [200, 200], [300, 300], [200, 400]], 8: [[200, 400], [300, 300], [400, 400]], 9: [[400, 400], [300, 300], [400, 200]],
  10: [[200, 200], [300, 100], [400, 200], [300, 300]], 11: [[400, 200], [300, 100], [400, 0]], 12: [[400, 0], [300, 100], [200, 0]],
};
/** Where the sign number sits: at the corner of the house nearest the middle of the chart. */
const SIGN_AT: Record<number, Pt> = {
  1: [200, 181], 2: [100, 82], 3: [82, 100], 4: [181, 200], 5: [82, 300], 6: [100, 318],
  7: [200, 219], 8: [300, 318], 9: [318, 300], 10: [219, 200], 11: [318, 100], 12: [300, 82],
};
const KENDRA_AT: Record<number, Pt> = { 1: [200, 92], 4: [92, 200], 7: [200, 308], 10: [308, 200] };

/** Splits n names over the rows of a house, widest rows first, and gives each its place. */
function northSpots(house: number, n: number, step: number, wide: number): Pt[] {
  const rows: Array<{ x: number; y: number; cap: number }> = [];
  if (KENDRA_AT[house]) {
    const [cx, cy] = KENDRA_AT[house];
    const capAt = (dy: number) => Math.max(1, Math.floor((2 * (100 - Math.abs(cy + dy - (house === 1 ? 100 : house === 7 ? 300 : 200)) - 12)) / wide));
    // 4 and 10 keep the inner corner for the sign number
    const maxCap = house === 4 || house === 10 ? 2 : 3;
    const count = n <= 2 ? 1 : n <= 5 ? 2 : n <= 7 ? 3 : 4;
    for (let i = 0; i < count; i++) { const dy = (i - (count - 1) / 2) * step; rows.push({ x: cx, y: cy + dy, cap: Math.min(maxCap, capAt(dy)) }); }
  } else if ([2, 12, 6, 8].includes(house)) {
    const top = house === 2 || house === 12, cx = house === 2 || house === 6 ? 100 : 300;
    const first = step * 0.8;
    for (let i = 0; i < 4; i++) { const d = first + i * step * 0.94; rows.push({ x: cx, y: top ? d : 400 - d, cap: Math.max(1, Math.floor((200 - 2 * d - 10) / wide)) }); }
  } else {
    const cy = house === 3 || house === 11 ? 100 : 300, left = house === 3 || house === 5;
    for (let i = 0; i < n; i++) { const dy = (i - (n - 1) / 2) * step; const room = 100 - Math.abs(dy); const x = Math.max(wide / 2 + 5, Math.min(room / 2, wide / 2 + 12)); rows.push({ x: left ? x : 400 - x, y: cy + dy, cap: 1 }); }
  }
  const out: Pt[] = [];
  let left = n;
  const total = rows.reduce((a, r) => a + r.cap, 0);
  rows.forEach((r, i) => {
    if (left <= 0) return;
    // kendras share the names evenly over their rows; triangles fill from the wide edge
    const rest = rows.slice(i + 1).reduce((a, q) => a + q.cap, 0);
    let take = KENDRA_AT[house] ? Math.max(left - rest, Math.min(r.cap, Math.ceil(left / (rows.length - i)))) : Math.min(r.cap, left);
    if (total < n && i === rows.length - 1) take = left;
    take = Math.min(take, left);
    for (let k = 0; k < take; k++) out.push([r.x + (k - (take - 1) / 2) * wide, r.y]);
    left -= take;
  });
  return out;
}

/** The middle of each house, for the one number a heat chart shows there. */
const MIDDLE: Record<number, Pt> = { ...KENDRA_AT, 2: [100, 37], 12: [300, 37], 6: [100, 363], 8: [300, 363], 3: [36, 100], 5: [36, 300], 11: [364, 100], 9: [364, 300] };

/** South Indian squares: Pisces top left, then clockwise. */
const SOUTH: Pt[] = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];

interface Props {
  lagna: number;
  signs: Record<Graha, number>;
  /** Degrees and retrograde marks: only the birth chart has them. */
  degrees?: Partial<Record<Graha | "Lagna", number>>;
  retro?: Partial<Record<Graha, boolean>>;
  style: "north" | "south";
  hi: boolean;
  pick?: Pick;
  onPick?: (p: Pick) => void;
  /** Aspects are shown only where they are read: in the birth chart. */
  showDrishti?: boolean;
  label: string;
  small?: boolean;
  /** Extra points written among the grahas, by sign: arudha padas, muntha. */
  marks?: Array<{ sign: number; text: string }>;
  /** A number and a colour for every house instead of the grahas (ashtakavarga points, bhava bala). */
  heat?: (house: number, sign: number) => { text: string; fill: string };
  /** The gold double frame of the first screen's charts. */
  frame?: boolean;
  tapHouses?: boolean;
  /** Houses to light up, when the screen has its own reason (rasi drishti). */
  lit?: number[];
}

export default function Chart({ lagna, signs, degrees, retro, style, hi, pick, onPick, showDrishti, label, small, marks, heat, frame, tapHouses, lit }: Props) {
  const houses = showDrishti || tapHouses;
  const houseOf = (g: Graha) => ((signs[g] - lagna + 12) % 12) + 1;
  const chosen = pick && "graha" in pick ? pick.graha : null;
  const home = pick ? ("graha" in pick ? houseOf(pick.graha) : houses ? pick.house : null) : null;
  const seen = new Set<number>(lit ?? (chosen && showDrishti ? DRISHTI[chosen].map((n) => ((home! + n - 2) % 12) + 1) : []));

  const names = new Map<number, Token[]>();
  names.set(1, [{ key: "Lagna", text: hi ? "ल" : "As" }]);
  const order = [...GRAHAS].sort((a, b) => (degrees?.[a] ?? 0) - (degrees?.[b] ?? 0));
  for (const g of order) {
    const h = houseOf(g);
    names.set(h, [...(names.get(h) ?? []), { key: g, graha: g, text: hi ? GRAHA[g].shortHi : GRAHA[g].shortEn }]);
  }

  for (const m of marks ?? []) { const h = ((m.sign - lagna + 12) % 12) + 1; names.set(h, [...(names.get(h) ?? []), { key: m.text, text: m.text, mark: true }]); }

  const base = small ? 25 : 20;
  const baseWide = degrees ? (hi ? 47 : 54) : small ? 40 : 34;
  const baseStep = degrees ? 23 : small ? 28 : 25;
  /** A crowded house (hora puts every graha in two signs) gets smaller names, so nothing crosses a line. */
  const fit = (h: number, n: number) => {
    if (KENDRA_AT[h]) return n > 7 ? 0.8 : 1;
    if ([3, 5, 9, 11].includes(h)) return Math.min(1, 150 / (n * baseStep));
    return n > (degrees ? 5 : 6) ? (n > 8 ? 0.62 : 0.7) : n > 4 && small ? 0.85 : 1;
  };
  const token = (t: Token, [x, y]: Pt, k = 1) => {
    const size = base * k, wide = baseWide * k, step = baseStep * k;
    const on = t.graha && t.graha === chosen;
    const deg = t.mark ? undefined : degrees?.[(t.graha ?? "Lagna") as Graha];
    return (
      <g key={t.key} className={`wb-tok${on ? " on" : ""}${t.mark ? " mark" : t.graha ? "" : " lagna"}${onPick && t.graha ? " tap" : ""}`}
        onClick={onPick && t.graha ? (e) => { e.stopPropagation(); onPick(on ? null : { graha: t.graha! }); } : undefined}>
        {on && <rect x={x - wide / 2 + 1} y={y - step / 2 + 1} width={wide - 2} height={step - 2} rx={5} />}
        <text x={x} y={y + size * 0.33} textAnchor="middle" fontSize={t.mark ? size * 0.8 : size} style={t.graha && !on ? { fill: GRAHA[t.graha].ink } : undefined}>
          {t.text}
          {t.graha && retro?.[t.graha] && <tspan className="wb-vakri" fontSize={size * 0.6} dy={-size * 0.3}>{hi ? "व" : "R"}</tspan>}
          {deg !== undefined && <tspan className="wb-deg" fontSize={size * 0.62} dx={2} dy={t.graha && retro?.[t.graha] ? size * 0.3 : 0}>{Math.floor(deg)}°</tspan>}
        </text>
      </g>
    );
  };
  const cls = (h: number) => `wb-house${home === h ? " home" : seen.has(h) ? " seen" : ""}${onPick && houses ? " tap" : ""}`;
  const tapHouse = (h: number) => (onPick && houses ? () => onPick(pick && "house" in pick && pick.house === h ? null : { house: h }) : undefined);

  const fill = (h: number) => (heat ? { fill: heat(h, (lagna + h - 1) % 12).fill } : undefined);
  const value = (h: number, [x, y]: Pt) => <text key={h} className="wb-heat" x={x} y={y + 9} textAnchor="middle" fontSize={27}>{heat!(h, (lagna + h - 1) % 12).text}</text>;
  const corner = "M0 0h26M0 0v26M7 7h12M7 7v12M7 7l9 9";

  return (
    <svg className="wb-chart" viewBox={frame ? "-17 -17 434 434" : "-2 -2 404 404"} role="img" aria-label={label}>
      {frame && <g className="wb-frame"><rect x={-9} y={-9} width={418} height={418} rx={2} />{[[-15, -15, 1, 1], [415, -15, -1, 1], [415, 415, -1, -1], [-15, 415, 1, -1]].map(([x, y, a, b]) => <path key={`${x}${y}`} d={corner} transform={`translate(${x} ${y}) scale(${a} ${b})`} />)}</g>}
      {style === "north" ? (
        <>
          {Object.entries(POLY).map(([h, pts]) => <polygon key={h} className={cls(+h)} points={pts.map((p) => p.join(",")).join(" ")} style={fill(+h)} onClick={tapHouse(+h)} />)}
          <g className="wb-lines"><rect x={0} y={0} width={400} height={400} /><path d="M0 0 400 400M400 0 0 400M200 0 400 200 200 400 0 200Z" /></g>
          {Object.entries(SIGN_AT).map(([h, [x, y]]) => <text key={h} className="wb-signno" x={x} y={y + 5} textAnchor="middle" fontSize={small ? 19 : 15}>{((lagna + +h - 1) % 12) + 1}</text>)}
          {heat && Object.entries(MIDDLE).map(([h, at]) => value(+h, at))}
          {!heat && [...names].map(([h, list]) => { const k = fit(h, list.length), at = northSpots(h, list.length, baseStep * k, baseWide * k); return list.map((t, i) => token(t, at[i] ?? at[at.length - 1], k)); })}
        </>
      ) : (
        <>
          {SOUTH.map(([c, r], s) => { const h = ((s - lagna + 12) % 12) + 1; return <rect key={s} className={cls(h)} x={c * 100} y={r * 100} width={100} height={100} style={fill(h)} onClick={tapHouse(h)} />; })}
          <g className="wb-lines">
            <rect x={0} y={0} width={400} height={400} /><rect x={100} y={100} width={200} height={200} />
            <path d="M100 0V100M200 0V100M300 0V100M100 300V400M200 300V400M300 300V400M0 100H100M0 200H100M0 300H100M300 100H400M300 200H400M300 300H400" />
            <path d={`M${SOUTH[lagna][0] * 100 + 24} ${SOUTH[lagna][1] * 100}L${SOUTH[lagna][0] * 100} ${SOUTH[lagna][1] * 100 + 24}`} />
          </g>
          {!small && SOUTH.map(([c, r], s) => <text key={s} className="wb-signno" x={c * 100 + 95} y={r * 100 + 95} textAnchor="end" fontSize={12}>{hi ? SIGNS[s].hi : SIGNS[s].en.slice(0, 3)}</text>)}
          {heat && SOUTH.map(([c, r], s) => value(((s - lagna + 12) % 12) + 1, [c * 100 + 50, r * 100 + 46]))}
          {!heat && [...names].map(([h, list]) => {
            const [c, r] = SOUTH[(lagna + h - 1) % 12];
            const k = list.length > 8 ? 0.72 : list.length > 6 ? 0.85 : 1;
            return list.map((t, i) => token(t, [c * 100 + (list.length === 1 ? 50 : i % 2 ? 75 : 26), r * 100 + 20 * k + 2 + Math.floor(i / 2) * baseStep * k], k));
          })}
        </>
      )}
    </svg>
  );
}
