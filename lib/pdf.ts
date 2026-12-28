/** A PDF file made in the browser itself, of the desk's report (`makePdf`) and of a free tool's result (`makeReport`): a page can hand
 *  a file to WhatsApp, but not what the print window saves. Each A4 page is drawn as it stands on a wide screen and kept as one
 *  picture, so Hindi letters join as they do on the page. Nothing leaves the device. */

const XHTML = "http://www.w3.org/1999/xhtml", SVG = "http://www.w3.org/2000/svg";
const W = 794, H = 1123, SHARP = 2.5;
/** Wide enough that no phone rule of the styles applies: the pages come out the same from every device. */
const WIDE = 1400;

const plain = (s: string) => s.replace(/["'\s]/g, "").toLowerCase();
const dataUrl = (b: Blob) => new Promise<string>((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result as string); r.onerror = () => fail(r.error); r.readAsDataURL(b); });

/** A sheet's own words, without its fonts. Read rule by rule the browser drops a `font` that names a variable when the same rule
 *  also sets one of its parts, and the pages came out with wider lines than on the screen. */
async function wordsOf(sheet: CSSStyleSheet, rules: CSSRule[]): Promise<string> {
  const own = sheet.href ? await fetch(sheet.href).then((x) => (x.ok ? x.text() : ""), () => "") : sheet.ownerNode?.textContent ?? "";
  return own.trim() ? own.replace(/@font-face\s*\{[^}]*\}/g, "") : rules.filter((r) => !(r instanceof CSSFontFaceRule)).map((r) => r.cssText).join("\n");
}

/** All styles of the page as one text. A picture may not load anything, so the letters it needs stand inside it: those `doc` has loaded. */
async function styles(doc: Document): Promise<string> {
  await doc.fonts.ready;
  const used = new Set([...doc.fonts].filter((f) => f.status === "loaded").map((f) => plain([f.family, f.weight, f.style, f.unicodeRange].join("|"))));
  const css: Array<Promise<string>> = [], faces: Array<Promise<string>> = [];
  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; } // a browser extension's own sheet
    css.push(wordsOf(sheet, [...rules]));
    for (const r of rules) {
      if (!(r instanceof CSSFontFaceRule)) continue;
      const p = (n: string, or: string) => r.style.getPropertyValue(n) || or, url = /url\(["']?([^"')]+)/.exec(p("src", ""))?.[1];
      const weight = p("font-weight", "400").replace("normal", "400").replace("bold", "700");
      if (!url || !used.has(plain([p("font-family", ""), weight, p("font-style", "normal"), p("unicode-range", "U+0-10FFFF")].join("|")))) continue;
      faces.push(fetch(new URL(url, sheet.href ?? location.href)).then((x) => (x.ok ? x.blob() : Promise.reject(new Error("font")))).then(dataUrl).then((d) => r.cssText.replace(/src:[^;]+;/, `src: url("${d}");`)));
    }
  }
  return [...(await Promise.all([...faces, ...css])), "*, ::before, ::after { animation: none !important; transition: none !important; }"].join("\n");
}

/** The elements around a piece stay for the styles that name them, but take no room. */
function around(piece: Element, from: Element | null): Element {
  let inner = piece;
  for (let up = from; up && up !== up.ownerDocument.body; up = up.parentElement) {
    const box = up.cloneNode(false) as Element;
    box.classList.remove("trial"); box.removeAttribute("id"); box.setAttribute("style", "display: contents !important;");
    box.append(inner); inner = box;
  }
  return inner;
}

/** One page as a picture that needs nothing from outside. */
function sheetOf(page: HTMLElement, css: string): string {
  const root = page.ownerDocument.documentElement, svg = document.createElementNS(SVG, "svg"), style = document.createElementNS(SVG, "style"), hold = document.createElementNS(SVG, "foreignObject");
  svg.setAttribute("class", root.className); svg.setAttribute("width", String(WIDE)); svg.setAttribute("height", String(H));
  svg.style.fontSize = getComputedStyle(root).fontSize; // here the picture, not <html>, is what a size in rem goes by
  hold.setAttribute("width", String(WIDE)); hold.setAttribute("height", String(H));
  style.textContent = css;
  const own = page.cloneNode(true) as HTMLElement;
  own.style.cssText = "position: absolute; left: 0; top: 0; margin: 0; border: 0;";
  // before the mark is paid for, a file carries ours, whatever the screen is showing just now
  if (page.closest(".trial")) own.querySelectorAll(":scope > .mark.mine").forEach((m) => m.remove());
  const inner = document.createElementNS(XHTML, "body");
  inner.setAttribute("class", document.body.className); inner.setAttribute("style", "margin: 0; background: none; overflow: visible; min-height: 0;");
  inner.append(around(own, page.parentElement));
  inner.setAttribute("lang", root.lang);
  hold.append(inner); svg.append(style, hold);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
}

/** Pictures of A4 pages in one file: a PDF holds a JPEG as it is. */
function bind(pages: Array<{ jpeg: Uint8Array<ArrayBuffer>; w: number; h: number }>, title: string): Blob {
  const enc = new TextEncoder(), out: BlobPart[] = [], at: number[] = [];
  let size = 0;
  const put = (x: string | Uint8Array<ArrayBuffer>) => { const b = typeof x === "string" ? enc.encode(x) : x; out.push(b); size += b.length; };
  const obj = (n: number, body: string, data?: Uint8Array<ArrayBuffer>) => { at[n] = size; put(`${n} 0 obj\n${body}\n`); if (data) { put("stream\n"); put(data); put("\nendstream\n"); } put("endobj\n"); };
  const hex = "FEFF" + [...Array(title.length)].map((_, i) => title.charCodeAt(i).toString(16).padStart(4, "0")).join("").toUpperCase();
  const first = (i: number) => 4 + i * 3, draw = enc.encode("q 595 0 0 842 0 0 cm /P Do Q");
  put("%PDF-1.4\n"); put(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  obj(1, "<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /DisplayDocTitle true >> >>");
  obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${first(i)} 0 R`).join(" ")}] >>`);
  obj(3, `<< /Title <${hex}> >>`);
  pages.forEach((p, i) => {
    const n = first(i);
    obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`);
    obj(n + 1, `<< /Length ${draw.length} >>`, draw);
    obj(n + 2, `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`, p.jpeg);
  });
  const xref = size, last = first(pages.length);
  put(`xref\n0 ${last}\n0000000000 65535 f \n${[...Array(last - 1)].map((_, i) => `${String(at[i + 1]).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${last} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(out, { type: "application/pdf" });
}

/** `step` is told how many pages are done. Throws where the browser cannot draw a page; printing still works there. */
export async function makePdf(pages: HTMLElement[], title: string, step: (done: number) => void): Promise<Blob> {
  const css = await styles(pages[0].ownerDocument), canvas = document.createElement("canvas"), made: Parameters<typeof bind>[0] = [];
  canvas.width = Math.round(W * SHARP); canvas.height = Math.round(H * SHARP);
  const c = canvas.getContext("2d", { alpha: false })!, webkit = !/Chrome|Chromium|Firefox/.test(navigator.userAgent);
  for (const page of pages) {
    const img = new Image();
    img.src = sheetOf(page, css); await img.decode();
    // Safari, and every browser on an iPhone, shows the letters only in a picture it has already drawn once
    for (let again = webkit ? 2 : 0; again >= 0; again--) {
      c.fillStyle = "#fffefa"; c.fillRect(0, 0, canvas.width, canvas.height);
      c.drawImage(img, 0, 0, WIDE * SHARP, H * SHARP);
      if (again) await new Promise((r) => setTimeout(r, 250));
    }
    const jpeg = await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("no page"))), "image/jpeg", 0.86));
    made.push({ jpeg: new Uint8Array(await jpeg.arrayBuffer()), w: canvas.width, h: canvas.height });
    step(made.length);
  }
  canvas.width = canvas.height = 0;
  return bind(made, title);
}

/* ── A free tool's result: one long piece, laid out on paper first. The sizes are also in globals.css (.pdf-page, .pdf-flow) ── */
const SIDE = 45, TOP = 40, BOTTOM = 56;
/** How wide the result is laid out before it is brought to the paper's width: the later ones make smaller letters, for a result that would leave only a few lines on its last page. */
const WIDTHS = [860, 920, 980];

/** Where the paper is cut, from the top: never through a line of words, a picture or a row of a table, and where there is room not
 *  through a table or a small box either, nor between a heading and what it stands over. */
function cuts(flow: HTMLElement, room: number): number[] {
  const view = flow.ownerDocument.defaultView!, { top, height } = flow.getBoundingClientRect(), hard: number[][] = [], soft: number[][] = [];
  const add = (to: number[][], r: DOMRect, more = 0) => { if (r.height) to.push([r.top - top, r.bottom - top + more]); };
  const words = flow.ownerDocument.createTreeWalker(flow, NodeFilter.SHOW_TEXT), range = flow.ownerDocument.createRange();
  while (words.nextNode()) { range.selectNodeContents(words.currentNode); for (const r of range.getClientRects()) add(hard, r); }
  for (const el of flow.querySelectorAll("*")) {
    if (el.matches("svg *")) continue;
    const r = el.getBoundingClientRect(), css = view.getComputedStyle(el);
    if (el.matches("svg, img, tr")) add(r.height < room ? hard : soft, r);
    else if (el.matches("table") && r.height < room * 0.7) add(soft, r);
    else if (el.matches("h1, h2, h3, h4, h5, .result-label")) soft.push([r.top - top - 6, r.bottom - top + 80]);
    else if (css.borderTopWidth !== "0px" || css.borderBottomWidth !== "0px" || css.backgroundColor !== "rgba(0, 0, 0, 0)" || css.backgroundImage !== "none") {
      if (r.height < room * 0.45) add(soft, r); else soft.push([r.top - top, r.top - top + 110], [r.bottom - top - 70, r.bottom - top]); // a large box is cut, but not at its very edge
    }
  }
  const free = (y: number, spans: number[][]) => spans.every(([a, b]) => b <= y + 0.5 || a >= y - 0.5), at = [0];
  for (let from = 0; height - from > room + 1; from = at[at.length - 1]) {
    const places = [...hard, ...soft].flat().filter((y) => y > from + room * 0.4 && y <= from + room).sort((a, b) => b - a);
    at.push(places.find((y) => free(y, hard) && free(y, soft)) ?? places.find((y) => free(y, hard)) ?? from + room);
  }
  return [...at, height];
}

/** A free tool's result as a PDF. It is laid out in a frame of its own, as wide as a computer's screen, so a phone makes the same pages. */
export async function makeReport(area: HTMLElement, title: string, step: (done: number, of: number) => void): Promise<Blob> {
  const frame = document.createElement("iframe");
  frame.tabIndex = -1; frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = `position: fixed; left: -9999px; top: 0; width: ${WIDE}px; height: ${H}px; border: 0;`;
  frame.srcdoc = "<!DOCTYPE html><html><head></head><body></body></html>";
  const open = new Promise((done) => { frame.onload = done; });
  document.body.append(frame);
  try {
    await open;
    const doc = frame.contentDocument!, root = doc.documentElement;
    root.className = document.documentElement.className; root.lang = document.documentElement.lang; doc.body.className = document.body.className;
    const sheets = [...document.querySelectorAll('link[rel="stylesheet"], style')].map((s) => doc.importNode(s, true));
    await Promise.all(sheets.map((s) => new Promise((done) => { if (s.localName === "link") s.addEventListener("load", done); else done(0); s.addEventListener("error", done); doc.head.append(s); })));
    const flow = doc.createElement("div");
    flow.className = "pdf-flow"; flow.append(doc.importNode(area, true));
    doc.body.append(around(flow, area.parentElement));
    // a picture may not load its own pictures: they stand inside it, and the hidden ones are not wanted
    await Promise.all([...flow.querySelectorAll("img")].map(async (el) => {
      if (!el.getClientRects().length) return el.remove();
      const src = el.src; el.removeAttribute("srcset"); el.removeAttribute("loading");
      el.src = await fetch(src).then((x) => x.blob()).then(dataUrl); await el.decode();
    }));
    await doc.fonts.ready;
    let at: number[] = [], small = 1;
    for (const wide of [...WIDTHS, WIDTHS[0]]) {
      flow.style.width = `${wide}px`; small = (W - 2 * SIDE) / wide;
      const room = (H - TOP - BOTTOM) / small; at = cuts(flow, room);
      if (at.length < 3 || at[at.length - 1] - at[at.length - 2] > room * 0.25) break;
    }
    const pages = at.slice(1).map((end, i) => {
      const page = doc.createElement("div"), slice = doc.createElement("div"), foot = doc.createElement("div"), own = flow.cloneNode(true) as HTMLElement;
      page.className = "pdf-page"; slice.className = "pdf-slice"; foot.className = "pdf-foot";
      slice.style.height = `${(end - at[i]) * small}px`; own.style.transform = `scale(${small}) translateY(${-at[i]}px)`;
      foot.innerHTML = `<span>AstroShivanii</span><span>astroshivanii.com</span><span>${i + 1} / ${at.length - 1}</span>`;
      slice.append(own); page.append(slice, foot); flow.parentElement!.append(page);
      return page;
    });
    return await makePdf(pages, title, (done) => step(done, pages.length));
  } finally { frame.remove(); }
}
