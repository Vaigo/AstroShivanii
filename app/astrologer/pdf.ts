/** The report as a PDF file, made in the browser itself: a page can hand a file to WhatsApp, but not what the print window saves.
 *  Each A4 page is drawn as it stands on a wide screen and kept as one picture, so Hindi letters join as they do on the page. Nothing leaves the device. */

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

/** All styles of the page as one text. A picture may not load anything, so the letters it needs stand inside it. */
async function styles(): Promise<string> {
  await document.fonts.ready;
  const used = new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => plain([f.family, f.weight, f.style, f.unicodeRange].join("|"))));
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

/** One page as a picture that needs nothing from outside. */
function sheetOf(page: HTMLElement, css: string): string {
  const root = document.documentElement, svg = document.createElementNS(SVG, "svg"), style = document.createElementNS(SVG, "style"), hold = document.createElementNS(SVG, "foreignObject");
  svg.setAttribute("class", root.className); svg.setAttribute("width", String(WIDE)); svg.setAttribute("height", String(H));
  hold.setAttribute("width", String(WIDE)); hold.setAttribute("height", String(H));
  style.textContent = css;
  const own = page.cloneNode(true) as HTMLElement;
  own.style.cssText = "position: absolute; left: 0; top: 0; margin: 0; border: 0;";
  // before the mark is paid for, a file carries ours, whatever the screen is showing just now
  if (page.closest(".trial")) own.querySelectorAll(":scope > .mark.mine").forEach((m) => m.remove());
  // the elements around the page stay for the styles that name them, but take no room
  let inner: Element = own;
  for (let up = page.parentElement; up && up !== root; up = up.parentElement) {
    const box = up === document.body ? document.createElementNS(XHTML, "body") : (up.cloneNode(false) as HTMLElement);
    if (up === document.body) box.setAttribute("class", up.className);
    box.classList.remove("trial"); box.removeAttribute("id");
    box.setAttribute("style", up === document.body ? "margin: 0; background: none; overflow: visible; min-height: 0;" : "display: contents !important;");
    box.append(inner); inner = box;
  }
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
  const css = await styles(), canvas = document.createElement("canvas"), made: Parameters<typeof bind>[0] = [];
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
