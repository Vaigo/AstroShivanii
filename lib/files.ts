/** A file made in the browser, on its way to the visitor: saved, or through the phone's own share sheet. Nothing passes through our server. */
export const fileName = (name: string) => name.replace(/[\\/:*?"<>|\s]+/g, " ").trim();
export function save(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = fileName(name);
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Only a phone or a tablet hands a file to WhatsApp by itself. */
export const canHand = (file: File) => matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: [file] });

/** A file through the phone's own share sheet. "press": it took too long to make, and the browser wants a fresh press; "no": not possible here.
 *  An iPhone gives WhatsApp either the words or the file, so there the file goes alone. */
export async function handOver(file: File, text?: string): Promise<"done" | "press" | "no"> {
  if (!canHand(file)) return "no";
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  try { await navigator.share({ files: [file], ...(text && !apple ? { text } : {}) }); return "done"; } catch (e) { const n = (e as Error).name; return n === "AbortError" ? "done" : n === "NotAllowedError" ? "press" : "no"; }
}
