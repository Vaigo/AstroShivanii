import type { Planet } from "@/lib/api/types";

/** North Indian chart, computed programmatically from API house numbers.
 *  House positions are FIXED (counter-clockwise): H1 top diamond, H2 top-left
 *  corner … H12 top-right corner. Sign number per house =
 *  ((lagna_sign_index + house − 1) mod 12) + 1. Never hand-place labels. */

// Kendra houses (1,4,7,10) are the large kite quarters — sign number sits
// toward the diamond's center, planets stack toward the kite's outer tip,
// with a wide gap since there's real room. Corner houses (2,3,5,6,8,9,11,12)
// are small triangles — sign number stays near the triangle's outer corner,
// planets anchor near its centroid, both pushed as far apart as the small
// shape allows (this is what was too tight before: e.g. house 10 had both
// anchors within 47px of each other despite being a large kendra house).
// Note: the vertical-edge triangles (3, 5, 9, 11) keep their sign numbers
// out of the widest horizontal band (y≈78–105 / 295–322) — that band is
// where multi-planet stacks get nudged by the chord-fit below, and a sign
// number sitting there collides with them.
const SIGN_NUM_POS: Record<number, [number, number]> = {
  1: [200, 160], 2: [101, 88], 3: [60, 124], 4: [160, 200],
  5: [60, 282], 6: [101, 323], 7: [200, 240], 8: [299, 323],
  9: [340, 282], 10: [240, 200], 11: [340, 124], 12: [299, 88],
};

const PLANET_ANCHOR: Record<number, [number, number]> = {
  1: [200, 55], 2: [100, 32], 3: [45, 78], 4: [95, 200],
  5: [45, 322], 6: [100, 368], 7: [200, 345], 8: [300, 368],
  9: [355, 322], 10: [340, 200], 11: [355, 78], 12: [300, 32],
};

// Corner houses render fewer, smaller, more tightly-stacked lines — a small
// triangle genuinely can't hold 4 lines of a 14.5px bold label without
// running into the sign number or the house's own edges.
const CORNER_HOUSES = new Set([2, 3, 5, 6, 8, 9, 11, 12]);

const ABBR: Record<string, string> = {
  Sun: "सू", Moon: "चं", Mars: "मं", Mercury: "बु", Jupiter: "गु",
  Venus: "शु", Saturn: "श", Rahu: "रा", Ketu: "के",
  Uranus: "यू", Neptune: "ने", Pluto: "प्लू",
};

const MODERN = new Set(["Uranus", "Neptune", "Pluto"]);

/** "5°43'47"" → "5°43'" — degree+minute only, no seconds (keeps chart labels
 *  compact while still being more precise than a bare rounded degree). */
function shortDms(dms: string | undefined): string | null {
  const m = dms?.match(/^(-?\d+°\d+')/);
  return m ? m[1] : null;
}

/** The 12 fixed house regions of the North Indian chart (square 2..398 with
 *  both diagonals + the midpoint diamond; diagonal×diamond intersections at
 *  (101,101)/(299,101)/(299,299)/(101,299)). Used for highlighting AND for
 *  fitting text inside each house's real boundaries. */
export const HOUSE_POLY: Record<number, string> = {
  1: "200,2 299,101 200,200 101,101",
  2: "2,2 200,2 101,101",
  3: "2,2 101,101 2,200",
  4: "2,200 101,101 200,200 101,299",
  5: "2,200 101,299 2,398",
  6: "2,398 101,299 200,398",
  7: "101,299 200,200 299,299 200,398",
  8: "200,398 299,299 398,398",
  9: "398,398 299,299 398,200",
  10: "200,200 299,101 398,200 299,299",
  11: "398,200 299,101 398,2",
  12: "398,2 299,101 200,2",
};

// Vertex arrays of the same polygons, for text-fitting geometry.
const HOUSE_VERTS: Record<number, Array<[number, number]>> = Object.fromEntries(
  Object.entries(HOUSE_POLY).map(([h, pts]) => [
    h,
    pts.split(" ").map((p) => p.split(",").map(Number) as [number, number]),
  ])
);

/** Horizontal chord [xmin, xmax] of a (convex) house polygon at height y —
 *  i.e. how much horizontal room the house actually has at that line. */
function chordAt(house: number, y: number): [number, number] | null {
  const verts = HOUSE_VERTS[house];
  const xs: number[] = [];
  for (let i = 0; i < verts.length; i++) {
    const [x1, y1] = verts[i];
    const [x2, y2] = verts[(i + 1) % verts.length];
    if (y1 === y2) {
      if (y1 === y) xs.push(x1, x2);
      continue;
    }
    const t = (y - y1) / (y2 - y1);
    if (t >= 0 && t <= 1) xs.push(x1 + t * (x2 - x1));
  }
  if (xs.length < 2) return null;
  return [Math.min(...xs), Math.max(...xs)];
}

// Rough bold-Devanagari width per code unit. Matras count as units but render
// near-zero width, so this overestimates slightly — the safe direction.
const CHAR_W = 0.58;

export interface ChartName { label: string; short: string; modern: boolean }
interface Spot { text: string; x: number; y: number; size: number }

/** The plain stack from the house's own anchor. Every line is fitted to the
 *  real room at its height: moved inward to stay inside, made a little smaller
 *  when it is long. Null when a name would still cross a line or get too small. */
function stacked(house: number, list: ChartName[]): Spot[] | null {
  const corner = CORNER_HOUSES.has(house), base = corner ? 12.5 : 14.5, step = corner ? 13 : 17;
  if (list.length > (corner ? 3 : 4)) return null;
  const out: Spot[] = [];
  for (const [i, { label }] of list.entries()) {
    const y = PLANET_ANCHOR[house][1] + i * step;
    // where the letters actually sit: the triangles taper
    const a = chordAt(house, y), b = chordAt(house, y - base * 0.8);
    if (!a || !b) return null;
    const min = Math.max(a[0], b[0]) + 4, max = Math.min(a[1], b[1]) - 4;
    const size = Math.min(base, (max - min) / (label.length * CHAR_W)), w = label.length * CHAR_W * size;
    if (size < base * 0.84) return null;
    out.push({ text: label, x: Math.min(Math.max(PLANET_ANCHOR[house][0], min + w / 2), max - w / 2), y, size });
  }
  return out;
}

/** Places for every name of a crowded house, or null when they do not fit at
 *  this size. Rows run from top to bottom; a row takes as many names as the
 *  house is wide there. Next to the sign's number a name could be read together
 *  with it, so a row goes there only with `beside`. Of all the heights the stack
 *  could start at, the one nearest the middle of the house wins. */
function rowsIn(house: number, texts: string[], size: number, beside: boolean): Spot[] | null {
  const verts = HOUSE_VERTS[house], ys = verts.map((v) => v[1]), low = Math.max(...ys);
  const middle = (Math.min(...ys) + low + (CORNER_HOUSES.has(house) ? verts.reduce((a, v) => a + v[1], 0) / verts.length : 0)) / (CORNER_HOUSES.has(house) ? 3 : 2);
  const [nx, ny] = SIGN_NUM_POS[house], step = size * 1.15, gap = size * 0.6, wide = (t: string) => t.length * CHAR_W * size;
  const clear = size > 15 ? 21 : 12, under = size > 15 ? 6 : 2; // larger names keep further from the number
  let best: Spot[] | null = null, off = Infinity;
  for (let from = Math.min(...ys) + size; from < low; from += 2) {
    const out: Spot[] = [], used: number[] = [];
    for (let y = from; out.length < texts.length && y < low; y += step) {
      const a = chordAt(house, y - size * 0.85), b = chordAt(house, y + size * 0.25);
      if (!a || !b) continue;
      let min = Math.max(a[0], b[0]) + 4, max = Math.min(a[1], b[1]) - 4;
      if (y - size * 0.85 < ny + under && y + size * 0.25 > ny - 13) {
        if (!beside && CORNER_HOUSES.has(house)) { if (out.length) break; continue; }
        if (nx - clear - min > max - nx - clear) max = nx - clear; else min = nx + clear;
      }
      const row: string[] = [];
      let long = 0;
      for (const t of texts.slice(out.length)) {
        const more = wide(t) + (row.length ? gap : 0);
        if (long + more > max - min) break;
        row.push(t); long += more;
      }
      if (!row.length) { if (out.length) break; continue; }
      const own = PLANET_ANCHOR[house][0];
      let x = Math.min(Math.max(own - long / 2, min), max - long);
      for (const t of row) { out.push({ text: t, x: x + wide(t) / 2, y, size }); x += wide(t) + gap; }
      used.push(y);
    }
    if (out.length < texts.length) continue;
    const d = Math.abs((used[0] + used[used.length - 1]) / 2 - size * 0.3 - middle);
    if (d < off) { off = d; best = out; }
  }
  return best;
}

/** No graha is ever left out: a house whose names do not fit in a plain stack
 *  is laid out in rows, first with the minutes, then with whole degrees
 *  (the table under the chart has the rest). */
function crowded(house: number, list: ChartName[], bare = false): Spot[] {
  const base = bare ? (CORNER_HOUSES.has(house) ? 26 : 30) : CORNER_HOUSES.has(house) ? 12.5 : 14.5;
  const tries: Array<[short: boolean, size: number, beside: boolean]> = [];
  for (const [short, least, beside] of bare ? [[false, 16, false], [false, 16, true], [false, 5, true]] as const : [[false, 11, false], [true, 11, false], [false, 11, true], [true, 5, true]] as const)
    for (let z = base; z >= least; z -= 0.5) tries.push([short, z, beside]);
  for (const [short, size, beside] of tries) {
    const got = rowsIn(house, list.map((n) => (short ? n.short : n.label)), size, beside);
    if (got) return got;
  }
  return [];
}

interface ChartOf {
  ascSignIndex: number;
  ascDegrees: number;
  /** Full "D°M'S"" ascendant DMS string — shown as degree+minute on the chart
   *  when available; falls back to a rounded ascDegrees if omitted. */
  ascDms?: string;
  planets: Record<string, Planet>;
  /** "lagna" (default) or "moon" — chandra kundli counts houses from the Moon sign. */
  mode?: "lagna" | "moon";
  /** Only the names, larger and without degrees or marks: for a picture that is
   *  seen small, and for a birth whose time (so its degrees) is not known. */
  bare?: boolean;
}

interface KundliChartProps extends ChartOf {
  size?: number;
  /** House numbers (1-12, counted in this chart's own mode) to shade gold —
   *  e.g. the house a paid question was answered from. */
  highlightHouses?: number[];
}

/** Where every number and name of a chart stands in its 400 x 400 square: for the
 *  drawing below and for a picture drawn elsewhere (lib/rashi-card.ts). */
export function chartLayout({ ascSignIndex, ascDegrees, ascDms, planets, mode = "lagna", bare }: ChartOf): { signs: Spot[]; names: Array<Spot & { modern: boolean }> } {
  // Chandra kundli: re-anchor everything to the Moon's sign.
  const moonSignIndex = planets.Moon?.sign_index ?? ascSignIndex;
  const anchorSign = mode === "moon" ? moonSignIndex : ascSignIndex;
  const houseOf = (p: Planet) =>
    mode === "moon" ? ((p.sign_index - moonSignIndex + 12) % 12) + 1 : p.house;

  // group planets by house (computed from the API's own house/sign fields)
  const byHouse = new Map<number, ChartName[]>();

  const push = (house: number, label: string, short: string, modern: boolean) => {
    if (!byHouse.has(house)) byHouse.set(house, []);
    byHouse.get(house)!.push({ label, short, modern });
  };

  if (mode === "lagna") {
    if (bare) push(1, "ल", "ल", false);
    else push(1, `ल ${shortDms(ascDms) ?? `${Math.round(ascDegrees)}°`}`, `ल ${Math.floor(ascDegrees)}°`, false);
  }
  for (const [name, p] of Object.entries(planets)) {
    const abbr = ABBR[name];
    if (!abbr || !p.house) continue;
    if (bare) { if (!MODERN.has(name)) push(houseOf(p), abbr, abbr, false); continue; }
    const deg = shortDms(p.dms) ?? `${Math.round(p.degrees)}°`;
    const dignity = p.is_exalted ? "↑" : p.is_debilitated ? "↓" : "";
    const combust = p.is_combust ? "(अ)" : "";
    const marked = `${abbr}${p.retrograde ? "(व)" : ""}${dignity}${combust}${p.is_vargottama ? "★" : ""}`;
    push(houseOf(p), marked + deg, `${marked}${Math.floor(p.degrees)}°`, MODERN.has(name));
  }
  return {
    signs: Array.from({ length: 12 }, (_, i) => ({ text: String(((anchorSign + i) % 12) + 1), x: SIGN_NUM_POS[i + 1][0], y: SIGN_NUM_POS[i + 1][1], size: 15 })),
    // a plain stack where it fits its house, else rows
    names: Array.from(byHouse.entries()).flatMap(([house, list]) =>
      ((bare ? null : stacked(house, list)) ?? crowded(house, list, bare)).map((p, i) => ({ ...p, modern: list[i].modern }))),
  };
}

export default function KundliChart({ size = 420, highlightHouses, ...chart }: KundliChartProps) {
  const { signs, names } = chartLayout(chart);

  return (
    <svg
      width="100%"
      viewBox="0 0 400 400"
      // height belongs in CSS ("auto" is invalid as an SVG attribute and
      // throws a console error on every render)
      style={{ maxWidth: size, height: "auto", display: "block" }}
      role="img"
      aria-label="जन्म कुंडली — North Indian chart"
    >
      <rect x="2" y="2" width="396" height="396" fill="#fffdf6" stroke="#511320" strokeWidth="3" />

      {/* Question-relevant house(s), shaded before the frame lines draw over */}
      {highlightHouses?.map((h) =>
        HOUSE_POLY[h] ? (
          <polygon key={`hl${h}`} points={HOUSE_POLY[h]} fill="rgba(224, 138, 46, 0.22)" stroke="#E08A2E" strokeWidth="2" />
        ) : null
      )}

      <line x1="2" y1="2" x2="398" y2="398" stroke="#511320" strokeWidth="1.6" />
      <line x1="398" y1="2" x2="2" y2="398" stroke="#511320" strokeWidth="1.6" />
      <polygon points="200,2 398,200 200,398 2,200" fill="none" stroke="#511320" strokeWidth="1.6" />

      {/* sign numbers */}
      {signs.map((s, i) => (
        <text key={`s${i + 1}`} x={s.x} y={s.y} fontSize="15" fill="#b3733a" textAnchor="middle" fontWeight="bold">
          {s.text}
        </text>
      ))}

      {names.map((p, i) => (
        <text key={i} x={p.x} y={p.y} fontSize={p.size} fill={p.modern ? "#6b5fa8" : "#1c2150"} textAnchor="middle" fontWeight="bold">
          {p.text}
        </text>
      ))}
    </svg>
  );
}
