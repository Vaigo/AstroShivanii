"use client";
/** "इस पेज पर": the parts of a long page in one row that stays in sight. It reads the headings the page itself carries, so a tool
 *  writes nothing for it. A short page, or one with a single part, has no such row. */
import { useEffect, useRef, useState } from "react";

/** The heading's own words: without its buttons' text, the small print, and what stands in brackets. */
function nameOf(h: Element): string {
  const copy = h.cloneNode(true) as Element;
  copy.querySelectorAll("small, .wb-link, .wb-what, .wb-tag").forEach((x) => x.remove());
  return (copy.textContent ?? "").replace(/\s*\([^)]*\)/g, "").trim();
}
/** The parts, top to bottom. What stands right under a heading of the page (`.wb-sub`) belongs to it and is not named again. */
function partsIn(page: Element): HTMLElement[] {
  const all = [...page.querySelectorAll<HTMLElement>("h2, .wb-pagehead h1")].slice(page.matches(".wb-tool") ? 1 : 0).filter((h) => h.offsetParent && !h.closest(".wb-tool .wb-glance, .wb-about, .wb-dashas, .wb-page, dialog, details"));
  let under: Element | null = null;
  const own = all.filter((h) => {
    if (!h.matches(".wb-sub, h1")) return !under?.contains(h);
    under = h.matches("h1") ? null : (h.closest(".wb-pagehead, .head") ?? h).nextElementSibling;
    while (under?.matches(".wb-hint, .wb-onpage, .wb-key")) under = under.nextElementSibling;
    return true;
  });
  // two columns are read across, as the eye meets them
  const at = new Map(own.map((h) => [h, Math.round(h.getBoundingClientRect().top / 30)]));
  return own.sort((a, b) => at.get(a)! - at.get(b)!);
}

export default function OnPage({ hi, className }: { hi: boolean; className?: string }) {
  const row = useRef<HTMLElement>(null), parts = useRef<HTMLElement[]>([]), sent = useRef(false);
  const [names, setNames] = useState<string[]>([]), [here, setHere] = useState(0);
  useEffect(() => {
    const me = row.current!, page = me.closest(".wb-tool, .wb-home"), box = me.closest(".wb-main");
    if (!page || !box) return;
    let due = 0;
    const read = () => {
      due = 0;
      // a page with a second head inside has one row, the first
      const list = page.querySelector(".wb-onpage") === me && !page.querySelector(".wb-pages") && box.scrollHeight > box.clientHeight * 1.7 ? partsIn(page) : [];
      parts.current = list.length > 2 ? list : [];
      setNames((old) => { const now = parts.current.map(nameOf); return old.join("|") === now.join("|") ? old : now; });
      look();
    };
    const look = () => { const line = me.getBoundingClientRect().bottom + 60; if (sent.current) return; const tops = parts.current.map((h) => Math.round(h.getBoundingClientRect().top / 30)), last = Math.max(...tops.filter((t) => t * 30 <= line)); setHere(Math.max(0, tops.indexOf(last))); };
    const soon = () => { due ||= requestAnimationFrame(read); };
    const seen = new MutationObserver(soon), size = new ResizeObserver(soon);
    seen.observe(page, { childList: true, subtree: true, characterData: true }); size.observe(page); box.addEventListener("scroll", look, { passive: true });
    return () => { seen.disconnect(); size.disconnect(); box.removeEventListener("scroll", look); cancelAnimationFrame(due); };
  }, []);
  useEffect(() => { const on = row.current?.querySelector<HTMLElement>("[aria-current]"), list = on?.parentElement; if (on && list) list.scrollLeft = on.offsetLeft - (list.clientWidth - on.clientWidth) / 2; }, [here, names]);
  const jump = (i: number) => {
    const h = parts.current[i], card = h.closest(".wb-card");
    setHere(i); sent.current = true; setTimeout(() => { sent.current = false; }, 300);
    (card?.querySelector("h2") === h ? card : h).scrollIntoView({ block: "start" });
  };
  return (
    <nav ref={row} className={`wb-onpage wb-noprint ${className ?? ""}`} hidden={!names.length} aria-label={hi ? "इस पेज पर" : "On this page"}>
      <span>{hi ? "इस पेज पर" : "On this page"}</span><div>{names.map((n, i) => <button key={i} type="button" aria-current={here === i ? "true" : undefined} onClick={() => jump(i)}>{n}</button>)}</div>
    </nav>
  );
}
