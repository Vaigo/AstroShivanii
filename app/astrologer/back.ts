"use client";
/** The desk in the browser's own history: Back shuts the window that is open, then goes to the tool before, where the reader left it, and only from the first one out of the desk.
 *  One entry is one place: a tool with what it was opened with. A window over it is an entry of its own while it is open. */
import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import { TOOLS } from "./data";

interface Place { tool: string; aim: string; /** a window lies over the tool */ over: boolean; cid: string }
type Kept = Place & { n: number };
const KNOWN = new Set([...TOOLS.map((t) => t.id), "all", "pay"]);
/** The place the present entry stands for: also what a page that was loaded again opens with. */
export const placeNow = (): Kept | undefined => { const p = window.history.state?.desk as Kept | undefined; return p && KNOWN.has(p.tool) ? p : undefined; };

export function useBack({ tool, aim, over, cid }: Place, page: RefObject<HTMLElement | null>, show: (tool: string, aim: string) => void, shut: () => void) {
  const at = useRef(0), tops = useRef<Record<number, number>>({}), /** our own step back is on its way */ stepping = useRef(false), filling = useRef(0);
  const still = () => window.clearInterval(filling.current);
  const write = (how: "pushState" | "replaceState", n: number) => { at.current = n; window.history[how]({ ...window.history.state, desk: { tool, aim, over, cid, n } }, ""); };
  /** Brings the history in line with the screen. */
  const follow = useEffectEvent(() => {
    if (stepping.current) return;
    const was = placeNow();
    if (!was) { write("replaceState", 0); return; }
    at.current = was.n;
    const same = was.tool === tool && was.aim === aim;
    if (same && was.over === over) { if (was.cid !== cid) write("replaceState", was.n); }
    else if (same && was.over) { stepping.current = true; window.history.back(); }
    else if (was.over) write("replaceState", was.n);
    else write("pushState", was.n + 1);
  });
  useEffect(() => { follow(); }, [tool, aim, over, cid]);

  const popped = useEffectEvent(() => {
    if (stepping.current) { stepping.current = false; follow(); return; }
    const to = placeNow();
    if (!to) return;
    if (over) shut(); else tops.current[at.current] = page.current?.scrollTop ?? 0;
    at.current = to.n;
    if (to.tool === tool && to.aim === aim) return;
    show(to.tool, to.aim);
    // the tool may still be filling in, so its old place is tried again for four seconds, or until the reader moves
    const top = tops.current[to.n] ?? 0; let left = 70;
    still();
    filling.current = window.setInterval(() => { const m = page.current; if (m) m.scrollTop = top; if (!m || m.scrollTop >= top - 2 || !left--) still(); }, 60);
  });
  useEffect(() => {
    const f = () => popped(), hand = ["wheel", "pointerdown", "keydown"];
    window.addEventListener("popstate", f); hand.forEach((e) => window.addEventListener(e, still, { passive: true }));
    return () => { window.removeEventListener("popstate", f); hand.forEach((e) => window.removeEventListener(e, still)); still(); };
  }, []);

  return {
    /** Before another tool opens: where the reader stood in this one. */
    leaving: () => { still(); tops.current[at.current - (over ? 1 : 0)] = page.current?.scrollTop ?? 0; },
    /** After a logout Back must not walk through a desk that is no longer there. */
    forgetAll: () => { const n = placeNow()?.n; if (n) window.history.go(-n); },
  };
}
