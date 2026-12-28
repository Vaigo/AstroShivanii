/** Files the astrologer can take away: a table for Excel, a chart as a picture, and charts to and from Jagannatha Hora.
 *  Every one of them carries a stamp, but the .jhd file: another program reads it line by line, and an extra line breaks it. */
import type { Client } from "./data";
import type { Mark } from "./desk";

export const BRAND = "AstroShivanii", SITE = "astroshivanii.com";
/** What a file carries: our name, or for an account that paid to take it off the astrologer's own words, or nothing. */
export interface Stamp { text: string; site: string }
export const stampOf = (m: Mark | null): Stamp => (m?.open ? { text: m.text.trim(), site: "" } : { text: BRAND, site: SITE });

/** The face for a text, and the size in px that makes it `width` wide, but never larger than `most`. */
export async function fitText(text: string, width: number, most: number): Promise<{ family: string; size: number }> {
  const family = getComputedStyle(document.body).getPropertyValue(/[\u0900-\u097f]/.test(text) ? "--font-devanagari" : "--font-display").trim() || "serif";
  await document.fonts.load(`600 100px ${family}`, text).catch(() => []);
  const c = document.createElement("canvas").getContext("2d")!;
  c.font = `600 100px ${family}`;
  return { family, size: Math.min(most, (100 * width) / Math.max(1, c.measureText(text).width)) };
}

export const fileName = (name: string) => name.replace(/[\\/:*?"<>|\s]+/g, " ").trim();
export function save(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = fileName(name);
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export type Cell = string | number | null | undefined;
/** Excel opens it straight away: UTF-8 with its mark, every text quoted, and no cell can start a formula. The stamp stands above
 *  the table, an empty row apart, so Excel still sorts and filters the table by itself. */
export function saveCsv(name: string, rows: Cell[][], stamp: Stamp) {
  const top = [stamp.text, stamp.site].filter(Boolean).join(" · "), all: Cell[][] = top ? [[top], [], ...rows] : rows;
  const cell = (v: Cell) => (typeof v === "number" ? String(v) : `"${String(v ?? "").replace(/^([=+@\-\t\r])/, "'$1").replace(/"/g, '""')}"`);
  save(`${name}.csv`, new Blob(["\ufeff" + all.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
}

/** The stamp across the middle of a picture, light enough to read every number through it. */
async function across(c: CanvasRenderingContext2D, text: string, x: number, y: number, side: number) {
  if (!text) return;
  const { family, size } = await fitText(text, side * 0.86, side * 0.17);
  c.save(); c.translate(x, y); c.rotate(-Math.PI / 6);
  c.font = `600 ${size}px ${family}`; c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = 0.16; c.fillStyle = "#a8741a"; c.fillText(text, 0, 0);
  c.restore();
}

/** The drawing exactly as it stands on the page (without a frame), 1600 px wide, with its title under it. Drawn shape by shape, so the page's own fonts are used. */
export async function drawPng(svg: SVGSVGElement, title: string, sub: string, stamp: Stamp): Promise<Blob> {
  await document.fonts.ready;
  const W = 1600, pad = 80, { x: left, y: top, width, height } = svg.querySelector(".wb-frame") ? { x: -2, y: -2, width: 404, height: 404 } : svg.viewBox.baseVal;
  const k = (W - 2 * pad) / width, H = Math.round(height * k) + 2 * pad + 170;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fffdf7"; c.fillRect(0, 0, W, H);
  c.save(); c.translate(pad, pad); c.scale(k, k); c.translate(-left, -top);
  for (const el of svg.querySelectorAll<SVGGraphicsElement>("polygon, rect, path, circle, text")) {
    const css = getComputedStyle(el);
    if (el.closest(".wb-frame") || css.display === "none" || css.visibility === "hidden") continue;
    if (el instanceof SVGTextElement) {
      const runs = el.querySelectorAll("tspan").length ? [...el.childNodes] : [el];
      let at = 0;
      for (const run of runs) {
        const text = run.textContent ?? "";
        if (!text) continue;
        const own = run instanceof Element ? getComputedStyle(run) : css;
        const p = el.getStartPositionOfChar(Math.min(at, el.getNumberOfChars() - 1));
        c.font = `${own.fontWeight} ${own.fontSize} ${own.fontFamily}`; c.fillStyle = own.fill; c.textAlign = "left";
        c.fillText(text, p.x, p.y);
        at += text.length;
      }
      continue;
    }
    const shape = el instanceof SVGPathElement ? new Path2D(el.getAttribute("d") ?? "") : new Path2D();
    const n = (a: string) => Number(el.getAttribute(a) ?? 0);
    if (el instanceof SVGPolygonElement) { [...el.points].forEach((p, i) => (i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y))); shape.closePath(); }
    if (el instanceof SVGRectElement) shape.roundRect(n("x"), n("y"), n("width"), n("height"), n("rx"));
    if (el instanceof SVGCircleElement) shape.arc(n("cx"), n("cy"), n("r"), 0, 7);
    if (css.fill !== "none") { c.globalAlpha = Number(css.fillOpacity || 1) * Number(css.opacity || 1); c.fillStyle = css.fill.startsWith("url") ? "#fffdf7" : css.fill; c.fill(shape); c.globalAlpha = 1; }
    if (css.stroke !== "none") { c.lineWidth = parseFloat(css.strokeWidth) || 1; c.strokeStyle = css.stroke; c.globalAlpha = Number(css.opacity || 1); c.stroke(shape); c.globalAlpha = 1; }
  }
  c.restore();
  await across(c, stamp.text, W / 2, pad + (height * k) / 2, Math.min(width, height) * k);
  const body = getComputedStyle(svg).fontFamily;
  // two long names together are wider than the picture: then the letters are smaller
  const line = (text: string, weight: number, size: number, y: number) => { do c.font = `${weight} ${size}px ${body}`; while (c.measureText(text).width > W - pad && (size -= 2) > 20); c.fillText(text, W / 2, y); };
  c.textAlign = "center"; c.fillStyle = "#511320"; line(title, 700, 52, H - 100);
  c.fillStyle = "#7a5a4a"; line([sub, stamp.site].filter(Boolean).join(" · "), 400, 36, H - 44);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("no picture"))), "image/png"));
}
export const savePng = async (name: string, png: Promise<Blob>) => save(`${name}.png`, await png);

/* ── WhatsApp: the astrologer chooses the chat there; no number is kept here and nothing passes through our server ── */
/** Opens WhatsApp with a text already written. */
export const waText = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export type Sent = "copied" | "saved";
/** A file through the phone's own share sheet. "press": it took too long to make, and the browser wants a fresh press; "no": not possible here.
 *  An iPhone gives WhatsApp either the words or the file, so there the file goes alone. */
export async function handOver(file: File, text?: string): Promise<"done" | "press" | "no"> {
  if (!matchMedia("(pointer: coarse)").matches || !navigator.canShare?.({ files: [file] })) return "no";
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  try { await navigator.share({ files: [file], ...(text && !apple ? { text } : {}) }); return "done"; } catch (e) { const n = (e as Error).name; return n === "AbortError" ? "done" : n === "NotAllowedError" ? "press" : "no"; }
}
/** Hands a picture over: on a phone through its own share sheet (then null: nothing is left to say), on a computer to the
 *  clipboard, and where neither works as a saved file. */
export async function sendPng(name: string, png: Promise<Blob>, text: string): Promise<Sent | null> {
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch && await handOver(new File([await png], `${fileName(name)}.png`, { type: "image/png" }), text) === "done") return null;
  if (!touch && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    // the picture is promised, not awaited: a browser lets a page write only in the moment of the press
    try { await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]); return "copied"; } catch { /* not allowed here: the file it is */ }
  }
  await savePng(name, png);
  return "saved";
}

/* ── Jagannatha Hora files (.jhd): time, zone, longitude and latitude as H.MM with decimal minutes, east negative; then the zone twice in plain hours ── */
const hm = (x: number) => { const a = Math.abs(x), h = Math.floor(a + 1e-9), m = (a - h) * 60; return (Math.sign(x) || 1) * (h + m / 100); };
const fromHm = (x: number) => { const a = Math.abs(x), h = Math.floor(a + 1e-9); return (Math.sign(x) || 1) * (h + ((a - h) * 100) / 60); };

export function saveJhd(c: Client) {
  const [y, m, d] = c.dob.split("-").map(Number), [h, mi] = c.tob.split(":").map(Number);
  const zone = (-hm(c.tz)).toFixed(6), tz = (-c.tz).toFixed(6), [city, ...rest] = c.place.split(",");
  const lines = [m, d, y, (h + mi / 100).toFixed(6), zone, (-hm(c.lon)).toFixed(6), hm(c.lat).toFixed(6), "0.000000", tz, tz, 0, 0, city.trim(), rest.join(",").trim() || "India", 1, "1013.250000", "20.000000", 0];
  save(`${c.name}.jhd`, new Blob([lines.join("\r\n") + "\r\n"], { type: "text/plain" }));
}

/** A chart from a .jhd file, or null when it is not one. The name is the file's name, as in Jagannatha Hora. */
export function readJhd(fileName: string, text: string): Client | null {
  const l = text.split(/\r?\n/).map((x) => x.trim()), n = l.slice(0, 7).map(Number);
  if (l.length < 7 || n.some((x) => !Number.isFinite(x))) return null;
  const [m, d, y, t, zone, lon, lat] = n;
  const two = (x: number) => String(x).padStart(2, "0");
  const minutes = Math.round(fromHm(t) * 60), dob = `${String(y).padStart(4, "0")}-${two(m)}-${two(d)}`;
  if (y < 1800 || y > 2399 || fromHm(zone) > 12 || fromHm(zone) < -14 || Number.isNaN(Date.parse(dob)) || minutes < 0 || minutes >= 1440 || Math.abs(fromHm(lat)) > 90 || Math.abs(fromHm(lon)) > 180) return null;
  return {
    id: `c${Date.now()}${Math.random().toString(36).slice(2, 6)}`, name: fileName.replace(/\.jhd$/i, "").trim().slice(0, 80) || "-", dob, tob: `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`,
    lat: +fromHm(lat).toFixed(4), lon: +(-fromHm(lon)).toFixed(4), tz: +(-fromHm(zone)).toFixed(4), place: [l[12], l[13]].filter((x) => /\p{L}{2}/u.test(x ?? "") && x !== "Unknown").join(", ") || `${fromHm(lat).toFixed(2)}, ${(-fromHm(lon)).toFixed(2)}`, note: "",
  };
}
