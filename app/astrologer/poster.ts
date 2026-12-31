/** The post of the day: one picture of the panchang under the astrologer's own name, for a WhatsApp status or a group.
 *  Drawn on a canvas, so the picture on the screen is the very one that is sent. Pure drawing; Post.tsx holds the page. */
import { fmtDate, GRAHA, GRAHAS, type DayData, type Limb, type SkyEvent, type Stretch, type Two } from "./data";
import { across, fitText, type Stamp } from "./download";
import { longDate, LIMB, monthName } from "./Panchang";
import { CHO, PAKSHA, VARA, WINDOW } from "./words";

export type Shape = "status" | "post";
export type Look = "day" | "maroon" | "light";
export type Below = "sky" | "cho" | "none";
export interface PostParts {
  day: DayData; /** the next change of sign, the Moon's left out */ next: SkyEvent | null; city: string; hi: boolean; shape: Shape; look: Look; below: Below;
  name: string; line: string; /** the astrologer's own words of the day */ words: string; photo: HTMLImageElement | null; stamp: Stamp;
}
export const SIZE: Record<Shape, [number, number]> = { status: [1080, 1920], post: [1080, 1350] };

/* ── the words ── */
const say = (t: Two, hi: boolean) => (hi ? t.hi : t.en);
/** "दोपहर 1:43", "1:43 PM": the clock as people say it. */
const part = (h: number) => (h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात");
const twelve = (iso: string) => `${(+iso.slice(11, 13) + 11) % 12 + 1}:${iso.slice(14, 16)}`;
const clock = (iso: string, hi: boolean) => (hi ? `${part(+iso.slice(11, 13))} ${twelve(iso)}` : `${twelve(iso)} ${+iso.slice(11, 13) < 12 ? "AM" : "PM"}`);
const next = (day: string, n = 1) => new Date(Date.parse(`${day}T00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** An hour of this day or of the ones after it. The night after midnight still belongs to the day before. */
export function when(iso: string, day: string, hi: boolean): string {
  const d = iso.slice(0, 10), t = clock(iso, hi);
  if (d === day || (hi && d === next(day) && +iso.slice(11, 13) < 4)) return t;
  if (d === next(day)) return hi ? `कल ${t}` : `${t} tomorrow`;
  const [n, m] = fmtDate(iso, hi).split(" ");
  return hi ? `${n} ${m}, ${t}` : `${t}, ${n} ${m}`;
}
/** "दोपहर 1:43 से 3:01": the part of the day is said once. */
export function span(s: Stretch, hi: boolean): string {
  const [a, b] = [clock(s.start, hi), clock(s.end, hi)];
  if (hi) return `${a} से ${part(+s.start.slice(11, 13)) === part(+s.end.slice(11, 13)) ? twelve(s.end) : b}`;
  return `${a.slice(-2) === b.slice(-2) ? twelve(s.start) : a} – ${b}`;
}
/** Abhijit, and on a Wednesday, which has none, the next good time of the day that keeps clear of Rahu kaal. */
export function goodWindow(d: DayData) {
  const rahu = d.windows.find((w) => w.id === "rahu"), day = d.windows.filter((w) => w.start >= d.sunrise && w.end <= d.sunset && (w.id === "abhijit" || !rahu || w.end <= rahu.start || w.start >= rahu.end));
  return ["abhijit", "amrit", "vijaya"].map((id) => day.find((w) => w.id === id)).find(Boolean) ?? null;
}
type Kind = keyof typeof LIMB;
const ROWS: Kind[] = ["tithi", "nakshatra", "yoga", "karana", "moon_sign"];
/** What a limb is, how long, and what follows it before the next sunrise. */
export function limbOf(d: DayData, k: Kind, hi: boolean): { name: string; till: string; then: string } {
  const list: Limb[] = d[k], of = (l: Limb) => say(LIMB[k].of(l.index), hi).replace(/^Vishti$/, "Vishti (Bhadra)"), whole = k === "moon_sign" && list[0].end >= d.next_sunrise;
  return { name: of(list[0]), till: whole ? (hi ? "पूरे दिन" : "all day") : hi ? `${when(list[0].end, d.date, hi)} तक` : `until ${when(list[0].end, d.date, hi)}`, then: list[1] ? (hi ? `फिर ${of(list[1])}` : `then ${of(list[1])}`) : "" };
}
const shortDay = (iso: string, hi: boolean) => new Date(`${iso.slice(0, 10)}T00:00Z`).toLocaleDateString(hi ? "hi-IN-u-nu-latn" : "en-IN", { timeZone: "UTC", day: "numeric", month: "long" });
export const nextTurn = (e: SkyEvent, hi: boolean) => (hi ? `${GRAHA[e.planet].hi} का ${say(LIMB.moon_sign.of(e.sign_index), hi)} में प्रवेश: ${shortDay(e.at, hi)}, ${clock(e.at, hi)}` : `${GRAHA[e.planet].en} enters ${say(LIMB.moon_sign.of(e.sign_index), hi)}: ${shortDay(e.at, hi)}, ${clock(e.at, hi)}`);
export const feasts = (d: DayData, hi: boolean) => d.festivals.map((f) => (hi ? f.name_hi : f.name)).join(" · ");

/** The same day as a short message, to go with the picture. */
export function postText(p: Pick<PostParts, "day" | "city" | "hi" | "name" | "line" | "words">): string {
  const { day: d, hi } = p, w = (id: string) => d.windows.find((x) => x.id === id), good = goodWindow(d), rahu = w("rahu"), f = feasts(d, hi);
  const limb = (k: Kind) => { const l = limbOf(d, k, hi); return `${say(LIMB[k], hi)}: ${l.name}, ${l.till}`; };
  return [`*${hi ? "पंचांग" : "Panchang"}: ${say(VARA[d.weekday], hi)}, ${longDate(d.date, hi, { day: "numeric" })}*`, ...(p.city.trim() ? [p.city.trim()] : []), "", ...(f ? [f] : []), limb("tithi"), limb("nakshatra"),
    ...(rahu ? [`${say(WINDOW.rahu, hi)}: ${span(rahu, hi)}`] : []), ...(good ? [`${say(WINDOW[good.id], hi)}: ${span(good, hi)}`] : []), ...(p.words.trim() ? ["", p.words.trim()] : []),
    ...(p.name.trim() || p.line.trim() ? ["", [p.name.trim(), p.line.trim()].filter(Boolean).join("\n")] : [])].join("\n");
}

/* ── the colours ── */
interface Paint { sky: [string, string, string]; ink: string; soft: string; gold: string; card: string; band: string; bandGold: string; moon: string }
/** Each weekday in the colour of its lord, from Sunday on; deep enough for light letters. */
const DAY_SKY: Array<[string, string, string]> = [["#5b1a10", "#a8431a", "#7a2612"], ["#1c2c49", "#4f6e91", "#2b4262"], ["#4d0f17", "#a02c2c", "#6b171e"], ["#0f3a2b", "#3b7f5b", "#1b5140"], ["#4f2f08", "#94631a", "#6b430e"], ["#4a1536", "#a35080", "#662148"], ["#11172e", "#3e4d80", "#1d2648"]];
const dark = (sky: [string, string, string]): Paint => ({ sky, ink: "#fff6e3", soft: "#f0dcbb", gold: "#f5cf79", card: "#fffaf0", band: sky[0], bandGold: "#f5cf79", moon: "rgba(10, 8, 20, .55)" });
const paintOf = (look: Look, weekday: number): Paint => (look === "day" ? dark(DAY_SKY[weekday]) : look === "maroon" ? dark(["#3f0d18", "#8a2f39", "#551320"])
  : { sky: ["#fff8e8", "#f7dfae", "#fbeed2"], ink: "#511320", soft: "#7a5548", gold: "#b27a16", card: "#fffdf8", band: "#511320", bandGold: "#f5cf79", moon: "#5e3d33" });
const LIGHT = "#fff6e3", INK = "#33161a", MUTED = "#7d5f55", BAD = "#b3312a", GOOD = "#2f7a48", HAIR = "#eadcc0";

/* ── the drawing ── */
const css = (name: string) => getComputedStyle(document.body).getPropertyValue(name).trim() || "serif";
const deva = (t: string) => /[\u0900-\u097f]/.test(t);

/** The Moon as it stands on the day: lit from the right while it grows, from the left while it wanes. */
function moon(c: CanvasRenderingContext2D, x: number, y: number, r: number, angle: number, shade: string, pale: boolean) {
  const lit = Math.cos((angle * Math.PI) / 180), waxing = angle < 180;
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = shade; c.fill(); c.strokeStyle = pale ? shade : "rgba(255, 240, 205, .45)"; c.lineWidth = pale ? 5 : 2; c.stroke();
  c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !waxing);
  // the edge of the light is half an ellipse: bulging into the dark side after the half Moon, into the lit one before it
  c.ellipse(x, y, Math.abs(lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, waxing === lit > 0);
  c.fillStyle = "#fff1cc"; c.shadowColor = "rgba(255, 226, 150, .75)"; c.shadowBlur = r * 0.5; c.fill(); c.shadowBlur = 0; c.clip();
  c.fillStyle = "rgba(170, 140, 90, .2)";
  for (const [a, b, s] of [[-0.35, -0.25, 0.24], [0.28, -0.42, 0.15], [0.12, 0.2, 0.27], [-0.42, 0.38, 0.14], [0.5, 0.12, 0.12]]) { c.beginPath(); c.arc(x + a * r, y + b * r, s * r, 0, 7); c.fill(); }
  c.restore();
}

export async function drawPost(p: PostParts): Promise<HTMLCanvasElement> {
  const { day: d, hi } = p, tall = p.shape === "status", [W, H] = SIZE[p.shape], cx = W / 2, paint = paintOf(p.look, d.weekday), body = css("--font-body");
  const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d")!;
  await Promise.all([400, 600, 700].flatMap((w) => ["क", "A"].map((t) => document.fonts.load(`${w} 40px ${body}`, t))).concat([document.fonts.load(`400 40px ${css("--font-devanagari")}`, "क"), document.fonts.load(`700 40px ${css("--font-display")}`, "A")])).catch(() => []);
  /** A text no wider than `most`; gives its width back. */
  const put = (t: string, x: number, y: number, size: number, o: { w?: number; color?: string; align?: CanvasTextAlign; most?: number; head?: boolean } = {}) => {
    const set = (s: number) => { c.font = o.head ? (deva(t) ? `400 ${s}px ${css("--font-devanagari")}` : `700 ${s}px ${css("--font-display")}`) : `${o.w ?? 400} ${s}px ${body}`; };
    set(size); let wide = c.measureText(t).width;
    if (o.most && wide > o.most) { set((size * o.most) / wide); wide = o.most; }
    c.textAlign = o.align ?? "left"; c.fillStyle = o.color ?? INK; c.fillText(t, x, y);
    return wide;
  };
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };

  /* the sky, and the glow over the horizon */
  const R = 432, up = tall ? 432 : 284, base = tall ? 672 : 396;
  const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, paint.sky[0]); sky.addColorStop(base / H, paint.sky[1]); sky.addColorStop(1, paint.sky[2]);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.save(); c.translate(cx, base); c.scale(1, up / R);
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.25); glow.addColorStop(0, "rgba(255, 214, 130, .3)"); glow.addColorStop(0.55, "rgba(255, 190, 100, .13)"); glow.addColorStop(1, "rgba(255, 190, 100, 0)");
  c.fillStyle = glow; c.beginPath(); c.arc(0, 0, R * 1.25, Math.PI, 0); c.fill(); c.restore();

  /* the day as an arch from sunrise to sunset, in its eight parts; Rahu kaal and the good time stand on it */
  const ms = (iso: string) => Date.parse(`${iso.slice(0, 16)}Z`), rise = ms(d.sunrise), long = ms(d.sunset) - rise, at = (iso: string) => Math.PI * (1 + Math.max(0, Math.min(1, (ms(iso) - rise) / long)));
  const arch = (a: number, b: number, color: string, thick: number) => { c.beginPath(); c.ellipse(cx, base, R, up, 0, a, b); c.strokeStyle = color; c.lineWidth = thick; c.lineCap = "butt"; c.stroke(); };
  const rahu = d.windows.find((w) => w.id === "rahu"), good = goodWindow(d);
  arch(Math.PI, 2 * Math.PI, p.look === "light" ? "rgba(178, 122, 22, .3)" : "rgba(255, 236, 196, .28)", 18);
  if (good) arch(at(good.start), at(good.end), p.look === "light" ? "#3c9159" : "#9fdc9f", 26);
  if (rahu) arch(at(rahu.start), at(rahu.end), p.look === "light" ? "#c23a31" : "#ff7b63", 26);
  for (let i = 1; i < 8; i++) { const a = Math.PI * (1 + i / 8), dot = (k: number) => [cx + Math.cos(a) * (R + k), base + Math.sin(a) * (up + k)] as const; c.beginPath(); c.moveTo(...dot(-9)); c.lineTo(...dot(9)); c.strokeStyle = paint.sky[0]; c.lineWidth = 3; c.stroke(); }
  c.fillStyle = paint.gold; c.globalAlpha = 0.75; c.fillRect(54, base - 1, W - 108, 2.5); c.globalAlpha = 1;
  for (const x of [cx - R, cx + R]) {
    c.save(); c.beginPath(); c.rect(0, 0, W, base); c.clip(); c.strokeStyle = paint.gold; c.lineWidth = 5; c.lineCap = "round";
    for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 + i / 6); c.beginPath(); c.moveTo(x + Math.cos(a) * 40, base + Math.sin(a) * 40); c.lineTo(x + Math.cos(a) * 54, base + Math.sin(a) * 54); c.stroke(); }
    c.beginPath(); c.arc(x, base, 30, 0, 7); c.fillStyle = paint.gold; c.fill(); c.restore();
  }

  /* under the arch: the Moon of the day, the weekday, the date */
  const u = tall ? 1 : 0.72, turn = (((d.planets.Moon.longitude - d.planets.Sun.longitude) % 360) + 360) % 360;
  put([hi ? "दैनिक पंचांग" : "Daily panchang", p.city.trim()].filter(Boolean).join(", "), cx, tall ? 176 : 70, tall ? 40 : 34, { w: 600, color: paint.gold, align: "center", most: W - 120 });
  moon(c, cx, base - (tall ? 312 : 222), tall ? 62 : 35, turn, paint.moon, p.look === "light");
  put(say(VARA[d.weekday], hi), cx, base - 128 * u + (tall ? 0 : 6), 124 * u, { head: true, color: paint.ink, align: "center", most: 640 });
  put(longDate(d.date, hi, { day: "numeric" }), cx, base - 44 * u + 4, 58 * u, { w: 600, color: paint.ink, align: "center", most: 680 });
  const foot = base + (tall ? 50 : 42), small = tall ? 29 : 27, big = tall ? 38 : 34, low = foot + (tall ? 44 : 39);
  put(hi ? "सूर्योदय" : "Sunrise", 60, foot, small, { color: paint.soft }); put(clock(d.sunrise, hi), 60, low, big, { w: 700, color: paint.ink });
  put(hi ? "सूर्यास्त" : "Sunset", W - 60, foot, small, { color: paint.soft, align: "right" }); put(clock(d.sunset, hi), W - 60, low, big, { w: 700, color: paint.ink, align: "right" });
  const paksha = PAKSHA(d.tithi[0].index);
  put(hi ? `${monthName(d, hi)}, ${paksha.hi} पक्ष` : `${monthName(d, hi)}, ${paksha.en} paksha`, cx, foot, small + 5, { w: 600, color: paint.ink, align: "center", most: 520 });
  put(`${hi ? "विक्रम संवत" : "Vikram Samvat"} ${d.samvat.vikram}`, cx, low, small + 1, { color: paint.soft, align: "center" });

  /* the astrologer, at the foot */
  const words = p.words.trim(), who = p.name.trim(), line = p.line.trim(), bandH = tall ? 236 : 178, bandY = H - bandH;
  c.fillStyle = paint.band; c.fillRect(0, bandY, W, bandH); c.fillStyle = paint.bandGold; c.fillRect(0, bandY, W, 4);
  const face = tall ? 92 : 72, fx = 60 + face, fy = bandY + (tall ? 84 : 66), left = p.photo ? fx + face + 34 : cx, room = p.photo ? W - left - 50 : W - 120, align: CanvasTextAlign = p.photo ? "left" : "center";
  if (p.photo) {
    const { naturalWidth: w, naturalHeight: h } = p.photo, k = Math.min(w, h);
    c.beginPath(); c.arc(fx, fy, face + 7, 0, 7); c.fillStyle = paint.bandGold; c.fill();
    c.save(); c.beginPath(); c.arc(fx, fy, face, 0, 7); c.clip(); c.fillStyle = "#fffdf8"; c.fillRect(fx - face, fy - face, 2 * face, 2 * face);
    c.imageSmoothingQuality = "high"; c.drawImage(p.photo, (w - k) / 2, (h - k) / 4, k, k, fx - face, fy - face, 2 * face, 2 * face); c.restore();
  }
  const mid = bandY + (tall ? 92 : 74);
  if (who) { const f = await fitText(who, room, tall ? 60 : 48); c.font = `600 ${f.size}px ${f.family}`; c.textAlign = align; c.fillStyle = paint.bandGold; c.fillText(who, left, line ? mid - 4 : mid + 16); }
  if (line) put(line, left, mid + (who ? (tall ? 50 : 40) : 10), tall ? 38 : 32, { w: 600, color: LIGHT, align, most: room });
  const ours = [p.stamp.text, p.stamp.site].filter(Boolean).join(" · ");
  if (ours) { c.globalAlpha = 0.75; put(ours, cx, H - (tall ? 28 : 18), tall ? 25 : 22, { color: LIGHT, align: "center", most: W - 120 }); c.globalAlpha = 1; }

  /* the card: when, the five limbs, and what was chosen to stand below. Its lines draw together when there is much to say */
  const f = feasts(d, hi), cardX = 44, cardW = W - 88, pad = 36, inner = cardW - 2 * pad, x0 = cardX + pad, pill = f ? (tall ? 76 : 60) : 0;
  const top = low + (tall ? 34 : 26) + pill / 2, bottom = bandY - (tall ? (p.photo ? 44 : 34) : p.photo ? 34 : 22);
  const need = { gap: 30, tile: 118, row: 62, title: 58, grid: 56, last: 56, say: words ? 74 : 0 };
  const lines = p.below === "none" ? 0 : p.below === "sky" ? 3 : 4, below = lines ? need.title + lines * need.grid + (p.below === "sky" && p.next ? need.last : 8) : 0;
  const whole = pill / 2 + need.gap + need.tile + 14 + ROWS.length * need.row + below + need.say + need.gap - 6, k = Math.min(tall ? 1.3 : 1.15, (bottom - top) / whole);
  const cardH = Math.min(bottom - top, whole * k), cardY = top + (bottom - top - cardH) / 2, z = (n: number) => n * Math.min(k, 1.2);
  c.save(); c.shadowColor = "rgba(20, 5, 5, .35)"; c.shadowBlur = 36; c.shadowOffsetY = 10; box(cardX, cardY, cardW, cardH, 34, paint.card); c.restore();
  if (f) {
    c.font = `700 ${tall ? 40 : 33}px ${body}`; const w = Math.min(cardW - 60, c.measureText(f).width + 84);
    box(cx - w / 2, cardY - pill / 2, w, pill, pill / 2, "#f0b93a"); put(f, cx, cardY + (tall ? 14 : 11), tall ? 40 : 33, { w: 700, color: "#4a1310", align: "center", most: w - 60 });
  }
  let y = cardY + (pill / 2 + need.gap) * k;
  const half = (inner - 20) / 2, tile = (x: number, name: string, text: string, color: string, tint: string) => {
    box(x, y, half, need.tile * k, 18, tint); box(x, y, 9, need.tile * k, 4, color);
    put(name, x + 30, y + 44 * k, z(31), { w: 600, color }); put(text, x + 30, y + 92 * k, z(41), { w: 700, most: half - 50 });
  };
  if (rahu) tile(x0, say(WINDOW.rahu, hi), span(rahu, hi), BAD, "#fbe6de");
  if (good) tile(x0 + half + 20, say(WINDOW[good.id], hi), span(good, hi), GOOD, "#e6f2df");
  y += (need.tile + 14) * k;
  const head = hi ? 178 : 218;
  for (const kind of ROWS) {
    const l = limbOf(d, kind, hi), foot = y + 43 * k, size = z(38), start = x0 + head;
    put(say(LIMB[kind], hi), x0, foot, z(31), { color: MUTED, most: head - 14 });
    // the three pieces of a line shrink together, so that a long one still says everything
    const measure = (s: number) => { c.font = `700 ${s}px ${body}`; const a = c.measureText(l.name).width; c.font = `400 ${s * 0.82}px ${body}`; return a + c.measureText(`${l.till}${l.then ? `, ${l.then}` : ""}`).width + 18; };
    const fit = Math.min(1, (inner - head) / measure(size)), w = put(l.name, start, foot, size * fit, { w: 700 });
    put(`${l.till}${l.then ? `, ${l.then}` : ""}`, start + w + 18 * fit, foot, size * 0.82 * fit, { color: MUTED });
    y += need.row * k;
    c.fillStyle = HAIR; c.fillRect(x0, y, inner, 1.5);
  }
  if (lines) {
    put(p.below === "sky" ? (hi ? "आज ग्रह किस राशि में हैं" : "Where the grahas stand") : hi ? "दिन का चौघड़िया" : "Choghadiya of the day", x0, y + 44 * k, z(31), { w: 700, color: "#7a1f2b" });
    y += need.title * k;
  }
  if (p.below === "sky") {
    const wide = inner / 3;
    GRAHAS.forEach((g, i) => {
      const x = x0 + (i % 3) * wide, foot = y + Math.floor(i / 3) * need.grid * k + 36 * k, s = d.planets[g], node = g === "Rahu" || g === "Ketu", size = z(34);
      c.beginPath(); c.arc(x + 9, foot - 11 * k, 9, 0, 7); c.fillStyle = GRAHA[g].color; c.fill();
      const w = put(hi ? GRAHA[g].hi : GRAHA[g].en, x + 28, foot, size * (hi ? 1 : 0.86), { color: MUTED });
      const back = s.retrograde && !node ? (hi ? "वक्री" : "retro") : "", at = x + 28 + w + 12, size2 = size * (hi ? 1 : 0.86);
      const v = put(say(LIMB.moon_sign.of(s.sign_index), hi), at, foot, size2, { w: 700, most: wide - w - (back ? 118 : 50) });
      if (back) put(back, at + v + 10, foot, size2 * 0.76, { w: 600, color: "#8a5a10" });
    });
    y += 3 * need.grid * k;
    if (p.next) put(nextTurn(p.next, hi), x0, y + 38 * k, z(31), { w: 600, color: "#8a5a10", most: inner });
    y += (p.next ? need.last : 8) * k;
  }
  if (p.below === "cho") {
    const day = d.choghadiya.slice(0, 8); c.font = `700 ${z(34)}px ${body}`;
    const past = 30 + 16 + Math.max(...day.map((w) => c.measureText(say(CHO[w.name], hi)).width));
    day.forEach((w, i) => {
      const x = x0 + (i > 3 ? inner / 2 + 10 : 0), foot = y + (i % 4) * need.grid * k + 36 * k, q = CHO[w.name];
      c.beginPath(); c.arc(x + 9, foot - 11 * k, 9, 0, 7); c.fillStyle = q.good ? GOOD : BAD; c.fill();
      put(say(q, hi), x + 30, foot, z(34), { w: 700, color: q.good ? GOOD : BAD }); put(span(w, hi), x + past, foot, z(32), { most: inner / 2 - past - 18 });
    });
    y += (4 * need.grid + 8) * k;
  }
  if (words) { box(x0, y + 6 * k, inner, 62 * k, 14, "#f8edd2"); put(words, cx, y + 47 * k, z(34), { w: 600, color: "#7a1f2b", align: "center", most: inner - 40 }); }
  await across(c, p.stamp.text, cx, cardY + cardH / 2, Math.min(cardW, cardH), 0.09);
  return canvas;
}

export const png = (canvas: HTMLCanvasElement) => new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("no picture"))), "image/png"));

/** A photo or a logo from the device, made small enough to stay in this browser. */
export async function smallPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadPhoto(url), { naturalWidth: w, naturalHeight: h } = img, k = Math.min(1, 480 / Math.min(w, h)), c = document.createElement("canvas");
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const x = c.getContext("2d")!; x.fillStyle = "#fffdf8"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.86);
  } finally { URL.revokeObjectURL(url); }
}
export const loadPhoto = (src: string) => new Promise<HTMLImageElement>((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => fail(new Error("no photo")); i.src = src; });
