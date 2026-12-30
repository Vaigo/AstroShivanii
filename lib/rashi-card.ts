import { HOUSE_POLY, chartLayout } from "@/components/KundliChart";

/** The free card of "Meri rashi" (/rashifal-2027/): name, Moon sign, nakshatra and a chart as one picture for WhatsApp.
 *  Drawn on a canvas in the visitor's own browser; the name is sent nowhere. No date, time or place of birth and no word of
 *  the year's results stand on it: people show it to others. */
export interface RashiCard {
  title: string;
  rashi: string;
  under: string;
  facts: Array<[label: string, value: string]>;
  chart: Parameters<typeof chartLayout>[0];
  chartName: string;
  invite: string;
}

const W = 1080, H = 1350;
const GOLD = "#C99A3A", BRIGHT = "#E7C36A", CREAM = "#fbeccb", MAROON = "#511320";
const SITE = "astroshivanii.com/rashifal-2027";

export async function drawRashiCard(card: RashiCard): Promise<Blob> {
  const root = getComputedStyle(document.documentElement), family = (name: string) => root.getPropertyValue(name).trim();
  const deva = `${family("--font-devanagari")}`, body = family("--font-body");
  // Tiro has no English letters here: they come from the display face
  const serif = `${family("--font-tiro-devanagari") || "'Tiro Devanagari Hindi'"}, ${family("--font-display")}, ${deva}`;
  const all = [card.title, card.rashi, card.under, card.chartName, card.invite, ...card.facts.flat(), "सूचंमंबुगुशुशराकेल"].join(" ");
  await Promise.all([`400 60px ${serif}`, `400 30px ${body}`, `700 30px ${body}`].map((f) => document.fonts.load(f, all).catch(() => [])));

  const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
  if (!c) throw new Error("canvas");
  canvas.width = W; canvas.height = H;

  const ground = c.createRadialGradient(W / 2, 520, 60, W / 2, 620, 900);
  ground.addColorStop(0, "#8a2a38"); ground.addColorStop(0.55, "#6E1E2A"); ground.addColorStop(1, "#43101b");
  c.fillStyle = ground; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(231, 195, 106, .2)";
  for (let y = 90, row = 0; y < H - 60; y += 62, row++) for (let x = 90 + (row % 2) * 45; x < W - 60; x += 90) { c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
  c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(38, 38, W - 76, H - 76);
  c.globalAlpha = 0.55; c.lineWidth = 1.5; c.strokeRect(54, 54, W - 108, H - 108); c.globalAlpha = 1;
  c.strokeStyle = BRIGHT; c.lineWidth = 7;
  for (const [x, y, dx, dy] of [[36, 36, 1, 1], [W - 36, 36, -1, 1], [36, H - 36, 1, -1], [W - 36, H - 36, -1, -1]]) {
    c.beginPath(); c.moveTo(x + 84 * dx, y); c.lineTo(x, y); c.lineTo(x, y + 84 * dy); c.stroke();
  }

  /** One line in the middle of `x`, made smaller where it is too long. */
  const line = (text: string, x: number, y: number, size: number, color: string, face: string, room = W - 180, weight = 400) => {
    c.font = `${weight} ${size}px ${face}`;
    const wide = c.measureText(text).width, fit = wide > room ? (size * room) / wide : size;
    c.font = `${weight} ${fit}px ${face}`;
    c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(text, x, y);
  };

  // letter by letter: older iPhones know no letter-spacing on a canvas
  [..."ASTROSHIVANII"].forEach((s, i, a) => line(s, W / 2 + (i - (a.length - 1) / 2) * 31, 116, 28, GOLD, serif));
  line(card.title, W / 2, 182, 46, CREAM, serif);
  line(card.rashi, W / 2, 298, 112, BRIGHT, serif);
  line(card.under, W / 2, 386, 32, CREAM, body);

  const side = 590, left = (W - side) / 2, top = 418, k = side / 400;
  c.fillStyle = "#fffdf6"; c.fillRect(left - 14, top - 14, side + 28, side + 28);
  c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(left - 14, top - 14, side + 28, side + 28);
  c.save(); c.translate(left, top); c.scale(k, k);
  c.strokeStyle = MAROON; c.lineWidth = 1.6; c.lineJoin = "round";
  for (const points of Object.values(HOUSE_POLY)) {
    c.beginPath();
    points.split(" ").forEach((p, i) => { const [x, y] = p.split(",").map(Number); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    c.closePath(); c.stroke();
  }
  const { signs, names } = chartLayout({ ...card.chart, bare: true });
  c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.fillStyle = "#b3733a"; for (const s of signs) { c.font = `700 ${s.size}px ${body}`; c.fillText(s.text, s.x, s.y); }
  c.fillStyle = "#1c2150"; for (const n of names) { c.font = `700 ${n.size}px ${body}`; c.fillText(n.text, n.x, n.y); }
  c.restore();
  line(card.chartName, W / 2, top + side + 54, 26, GOLD, body);

  const cell = (W - 160) / card.facts.length;
  card.facts.forEach(([label, value], i) => {
    const x = 80 + cell * (i + 0.5);
    line(label, x, 1118, 25, GOLD, body, cell - 24);
    line(value, x, 1162, 36, CREAM, serif, cell - 24);
    if (i) { c.strokeStyle = "rgba(201, 154, 58, .5)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(80 + cell * i, 1092); c.lineTo(80 + cell * i, 1170); c.stroke(); }
  });
  c.strokeStyle = GOLD; c.lineWidth = 1.5; c.beginPath(); c.moveTo(240, 1200); c.lineTo(W - 240, 1200); c.stroke();
  line(card.invite, W / 2, 1244, 29, CREAM, body);
  line(SITE, W / 2, 1284, 31, BRIGHT, body, W - 180, 700);

  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("canvas"))), "image/jpeg", 0.92));
}
