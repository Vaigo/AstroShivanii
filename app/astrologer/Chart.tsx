"use client";
import { DRISHTI, GRAHA, GRAHAS, mod12, SIGNS, type Graha } from "./data";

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

/** East Indian: Aries on top, then against the clock; the four corner squares are cut in two. */
const A = 400 / 3, B = 800 / 3;
const EAST: Pt[][] = [
  [[A, 0], [B, 0], [B, A], [A, A]], [[0, 0], [A, 0], [A, A]], [[0, 0], [A, A], [0, A]], [[0, A], [A, A], [A, B], [0, B]], [[0, B], [A, B], [0, 400]], [[A, B], [A, 400], [0, 400]],
  [[A, B], [B, B], [B, 400], [A, 400]], [[B, B], [400, 400], [B, 400]], [[B, B], [400, B], [400, 400]], [[B, A], [400, A], [400, B], [B, B]], [[B, A], [400, 0], [400, A]], [[B, 0], [400, 0], [B, A]],
];
const EAST_NO: Pt[] = [[B - 11, A - 12], [A - 10, A - 24], [A - 27, A - 11], [A - 11, B - 12], [A - 27, B + 12], [A - 10, B + 27], [B - 11, 388], [B + 10, B + 27], [B + 27, B + 12], [389, B - 12], [B + 27, A - 11], [B + 10, A - 24]];
const mid = (pts: Pt[]): Pt => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
/** The gold line of the new first house in the East Indian chart: two sides, away from the sign's number. */
const eastFrom = (s: number): string => {
  const pts = EAST[s], [cx, cy] = mid(pts), far = (p: Pt) => Math.hypot(p[0] - 200, p[1] - 200), [tip, side, edge] = [...pts].sort((a, b) => far(a) - far(b));
  // on the slanting side it stops before the number
  const stop: Pt = [edge[0] + (tip[0] - edge[0]) * 0.7, edge[1] + (tip[1] - edge[1]) * 0.7], k = s % 3 ? 0.94 : 0.9;
  return "M" + (s % 3 ? [stop, edge, side] : [pts[3], pts[0], pts[1]]).map(([x, y]) => `${cx + (x - cx) * k} ${cy + (y - cy) * k}`).join(" ");
};
/** Places for n names in a sign of the East Indian chart, or null when they do not fit at this size. */
function eastSpots(sign: number, n: number, step: number, wide: number): Pt[] | null {
  const pts = EAST[sign], ys = pts.map((p) => p[1]), top = Math.min(...ys), bottom = Math.max(...ys);
  if (sign % 3 === 0) {
    const cols = Math.floor(127 / wide), rows = Math.ceil(n / cols), [cx, cy] = mid(pts);
    if (rows * step > 122) return null;
    return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), mine = Math.min(cols, n - r * cols); return [cx + ((i % cols) - (mine - 1) / 2) * wide, cy - (rows > 3 ? 4 : 0) + (r - (rows - 1) / 2) * step]; });
  }
  // a triangle: rows from its wide edge towards the tip, where the sign's number stands
  const wideTop = [1, 4, 8, 11].includes(sign), out: Pt[] = [], half = step * 0.4;
  /** Where the slanting side is at a height. */
  const slant = (y: number) => (sign < 3 || sign === 7 || sign === 8 ? y : 400 - y);
  for (let r = 0; out.length < n; r++) {
    const y = wideTop ? top + 3 + (r + 0.5) * step : bottom - 3 - (r + 0.5) * step, edge = slant(wideTop ? y + half : y - half);
    let [x1, x2] = [1, 5, 8, 10].includes(sign) ? [edge, sign < 6 ? A : 400] : [sign < 6 ? 0 : B, edge];
    // a row beside the sign's number starts after it
    const [nx, ny] = EAST_NO[sign];
    if (Math.abs(y - ny) < step * 0.5 + 6) { if (nx > (x1 + x2) / 2) x2 = Math.min(x2, nx - 9); else x1 = Math.max(x1, nx + 9); }
    const take = Math.min(n - out.length, Math.floor((x2 - x1 - 4) / wide));
    if (take < 1 || r > 5) return null;
    const cx = (x1 + x2) / 2;
    for (let k = 0; k < take; k++) out.push([cx + (k - (take - 1) / 2) * wide, y]);
  }
  return out;
}

/* ── the ring outside a chart: the grahas of another moment, each beside the house it is crossing ── */
const T = 50;
/** By house in the north, by sign (plus one) in the east: three cells to a side. */
const THIRDS: Record<number, [number, number, boolean]> = { 2: [A / 2, -T / 2, true], 1: [200, -T / 2, true], 12: [400 - A / 2, -T / 2, true], 6: [A / 2, 400 + T / 2, true], 7: [200, 400 + T / 2, true], 8: [400 - A / 2, 400 + T / 2, true], 3: [-T / 2, A / 2, false], 4: [-T / 2, 200, false], 5: [-T / 2, 400 - A / 2, false], 11: [400 + T / 2, A / 2, false], 10: [400 + T / 2, 200, false], 9: [400 + T / 2, 400 - A / 2, false] };
const cuts = (at: number[]) => at.map((x) => `M${x} ${-T}V0M${x} 400V${400 + T}`).join("");
function ringSpots(x: number, y: number, flat: boolean, n: number, long: number): Array<[number, number, number]> {
  const lines = n * 32 > long ? 2 : 1, each = Math.ceil(n / lines), size = lines === 2 ? 17 : 22, gap = Math.min(size * 1.6, (long - 6) / each);
  return Array.from({ length: n }, (_, i) => { const line = Math.floor(i / each), mine = Math.min(each, n - line * each), a = ((i % each) - (mine - 1) / 2) * gap, b = (line - (lines - 1) / 2) * 22; return flat ? [x + a, y + b, size] : [x + b * 1.1, y + a * 0.9, size]; });
}

interface Props {
  /** The sign of the first house. */
  lagna: number;
  /** The sign of the real lagna, when the houses are counted from somewhere else. */
  asc?: number;
  signs: Record<Graha, number>;
  /** Degrees and retrograde marks: only the birth chart has them. */
  degrees?: Partial<Record<Graha | "Lagna", number>>;
  retro?: Partial<Record<Graha, boolean>>;
  style: "north" | "south" | "east";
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
  /** Another moment's grahas around the chart. */
  ring?: { signs: Record<Graha, number>; /** the sign of its own lagna, when it is a chart and not only a sky */ asc?: number; retro?: Partial<Record<Graha, boolean>>; pick?: Graha | null; onPick?: (g: Graha | null) => void };
}

export default function Chart({ lagna, asc, signs, degrees, retro, style, hi, pick, onPick, showDrishti, label, small: tiny, marks, heat, frame, tapHouses, lit, ring }: Props) {
  const small = tiny || !!ring;
  const houses = showDrishti || tapHouses;
  const houseOf = (g: Graha) => ((signs[g] - lagna + 12) % 12) + 1;
  const chosen = pick && "graha" in pick ? pick.graha : null;
  const home = pick ? ("graha" in pick ? houseOf(pick.graha) : houses ? pick.house : null) : null;
  const seen = new Set<number>(lit ?? (chosen && showDrishti ? DRISHTI[chosen].map((n) => ((home! + n - 2) % 12) + 1) : []));

  const names = new Map<number, Token[]>();
  names.set(asc === undefined ? 1 : mod12(asc - lagna) + 1, [{ key: "Lagna", text: hi ? "ल" : "As" }]);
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
    <svg className={`wb-chart${ring ? " ringed" : ""}`} viewBox={ring ? `${-T - 2} ${-T - 2} ${404 + 2 * T} ${404 + 2 * T}` : frame ? "-17 -17 434 434" : "-2 -2 404 404"} role="img" aria-label={label}>
      {ring && <Around ring={ring} lagna={lagna} style={style} hi={hi} />}
      {frame && <g className="wb-frame"><rect x={-9} y={-9} width={418} height={418} rx={2} />{[[-15, -15, 1, 1], [415, -15, -1, 1], [415, 415, -1, -1], [-15, 415, 1, -1]].map(([x, y, a, b]) => <path key={`${x}${y}`} d={corner} transform={`translate(${x} ${y}) scale(${a} ${b})`} />)}</g>}
      {style === "north" ? (
        <>
          {Object.entries(POLY).map(([h, pts]) => <polygon key={h} className={cls(+h)} points={pts.map((p) => p.join(",")).join(" ")} style={fill(+h)} onClick={tapHouse(+h)} />)}
          <g className="wb-lines"><rect x={0} y={0} width={400} height={400} /><path d="M0 0 400 400M400 0 0 400M200 0 400 200 200 400 0 200Z" /></g>
          {asc !== undefined && <path className="wb-from" d="M107 100 200 7 293 100" />}
          {Object.entries(SIGN_AT).map(([h, [x, y]]) => <text key={h} className="wb-signno" x={x} y={y + 5} textAnchor="middle" fontSize={small ? 19 : 15}>{((lagna + +h - 1) % 12) + 1}</text>)}
          {heat && Object.entries(MIDDLE).map(([h, at]) => value(+h, at))}
          {!heat && [...names].map(([h, list]) => { const k = fit(h, list.length), at = northSpots(h, list.length, baseStep * k, baseWide * k); return list.map((t, i) => token(t, at[i] ?? at[at.length - 1], k)); })}
        </>
      ) : style === "east" ? (
        <>
          {EAST.map((pts, s) => { const h = ((s - lagna + 12) % 12) + 1; return <polygon key={s} className={cls(h)} points={pts.map((p) => p.join(",")).join(" ")} style={fill(h)} onClick={tapHouse(h)} />; })}
          <g className="wb-lines"><rect x={0} y={0} width={400} height={400} /><path d={`M${A} 0V400M${B} 0V400M0 ${A}H400M0 ${B}H400M0 0L${A} ${A}M400 0L${B} ${A}M0 400L${A} ${B}M400 400L${B} ${B}`} /></g>
          {asc !== undefined && <path className="wb-from" d={eastFrom(lagna)} />}
          {EAST_NO.map(([x, y], s) => <text key={s} className="wb-signno" x={x} y={y + 5} textAnchor="middle" fontSize={small ? 17 : 14}>{s + 1}</text>)}
          {heat && EAST.map((pts, s) => value(((s - lagna + 12) % 12) + 1, mid(pts)))}
          {!heat && [...names].map(([h, list]) => {
            const s = (lagna + h - 1) % 12, k = [1, 0.9, 0.8, 0.7, 0.62, 0.55].find((q) => eastSpots(s, list.length, baseStep * q, baseWide * q)) ?? 0.46, at = eastSpots(s, list.length, baseStep * k, baseWide * k);
            return at && list.map((t, i) => token(t, at[i], k));
          })}
        </>
      ) : (
        <>
          {SOUTH.map(([c, r], s) => { const h = ((s - lagna + 12) % 12) + 1; return <rect key={s} className={cls(h)} x={c * 100} y={r * 100} width={100} height={100} style={fill(h)} onClick={tapHouse(h)} />; })}
          <g className="wb-lines">
            <rect x={0} y={0} width={400} height={400} /><rect x={100} y={100} width={200} height={200} />
            <path d="M100 0V100M200 0V100M300 0V100M100 300V400M200 300V400M300 300V400M0 100H100M0 200H100M0 300H100M300 100H400M300 200H400M300 300H400" />
            <path d={`M${SOUTH[lagna][0] * 100 + 24} ${SOUTH[lagna][1] * 100}L${SOUTH[lagna][0] * 100} ${SOUTH[lagna][1] * 100 + 24}`} />
          </g>
          {asc !== undefined && <path className="wb-from" d={`M${SOUTH[lagna][0] * 100 + 5} ${SOUTH[lagna][1] * 100 + 95}v-90h90`} />}
          {!small && SOUTH.map(([c, r], s) => <text key={s} className="wb-signno" x={c * 100 + 95} y={r * 100 + 95} textAnchor="end" fontSize={12}>{hi ? SIGNS[s].hi : SIGNS[s].en.slice(0, 3)}</text>)}
          {heat && SOUTH.map(([c, r], s) => value(((s - lagna + 12) % 12) + 1, [c * 100 + 50, r * 100 + 46]))}
          {!heat && [...names].map(([h, list]) => {
            const [c, r] = SOUTH[(lagna + h - 1) % 12];
            // two Latin letters, the R and a two-figure degree are wider than half a square: such a square writes smaller
            const long = !hi && !!degrees && list.length > 1 && list.some((t) => t.graha && retro?.[t.graha] && (degrees[t.graha] ?? 0) >= 10);
            const k = Math.min(long ? 0.84 : 1, list.length > 8 ? 0.72 : list.length > 6 ? 0.85 : 1);
            return list.map((t, i) => token(t, [c * 100 + (list.length === 1 ? 50 : i % 2 ? 75 : 26), r * 100 + 20 * k + 2 + Math.floor(i / 2) * baseStep * k], k));
          })}
        </>
      )}
    </svg>
  );
}

function Around({ ring, lagna, style, hi }: { ring: NonNullable<Props["ring"]>; lagna: number; style: Props["style"]; hi: boolean }) {
  const south = style === "south";
  const cell = (s: number): [number, number, boolean, number] => {
    if (!south) return [...THIRDS[style === "north" ? ((s - lagna + 12) % 12) + 1 : s + 1], A];
    const [c, r] = SOUTH[s];
    return r === 0 || r === 3 ? [c * 100 + 50, r ? 400 + T / 2 : -T / 2, true, 100] : [c ? 400 + T / 2 : -T / 2, r * 100 + 50, false, 100];
  };
  return (
    <g>
      <rect className="wb-band" x={-T} y={-T} width={400 + 2 * T} height={400 + 2 * T} rx={3} />
      <rect className="wb-house" width={400} height={400} />
      <path className="wb-bandcut" d={south ? `${cuts([100, 200, 300])}M${-T} 200H0M400 200H${400 + T}M${-T} 100H0M400 100H${400 + T}M${-T} 300H0M400 300H${400 + T}` : `${cuts([A, B])}M${-T} ${A}H0M400 ${A}H${400 + T}M${-T} ${B}H0M400 ${B}H${400 + T}M${-T} ${-T}L0 0M${400 + T} ${-T}L400 0M${-T} ${400 + T}L0 400M${400 + T} ${400 + T}L400 400`} />
      {SIGNS.map((_, s) => {
        const list: Array<Graha | "L"> = [...(ring.asc === s ? ["L" as const] : []), ...GRAHAS.filter((g) => ring.signs[g] === s)], [x, y, flat, long] = cell(s);
        return ringSpots(x, y, flat, list.length, long).map(([gx, gy, size], i) => {
          const g = list[i], on = ring.pick === g;
          if (g === "L") return <text key="L" className="wb-ringasc" x={gx} y={gy + size * 0.33} textAnchor="middle" fontSize={size}>{hi ? "ल" : "As"}</text>;
          return (
            <g key={g} className={`wb-tok${on ? " on" : ""}${ring.onPick ? " tap" : ""}`} onClick={ring.onPick && (() => ring.onPick!(on ? null : g))}>
              <rect className="hit" x={gx - 15} y={gy - 13} width={30} height={26} rx={5} />
              <text x={gx} y={gy + size * 0.33} textAnchor="middle" fontSize={size} style={on ? undefined : { fill: GRAHA[g].ink }}>{hi ? GRAHA[g].shortHi : GRAHA[g].shortEn}{ring.retro?.[g] && g !== "Rahu" && g !== "Ketu" && <tspan className="wb-vakri" fontSize={size * 0.6} dy={-size * 0.3}>{hi ? "व" : "R"}</tspan>}</text>
            </g>
          );
        });
      })}
    </g>
  );
}
