"use client";

import { useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import { usePathname } from "next/navigation";

/** What a page held when the visitor went on to another one. It lives in this tab's memory only and is gone with a reload:
 *  birth details are never written to the disk for this. */
const memory = new Map<string, unknown>();
/** The mark on the present entry of the browser's history. */
const entry = () => (typeof window === "undefined" ? undefined : (window.history.state?.kept as string | undefined));

/** useState for a form field or a result that Back gives back. Without it a visitor who opened a link under their kundli and
 *  pressed Back found an empty form. A fresh visit to the page starts empty as before: only the same history entry finds its
 *  value again. `name` is unique on the page; an empty name is a plain useState. */
export function useKept<T>(name: string, first: T): [T, Dispatch<SetStateAction<T>>] {
  const slot = `${usePathname()} ${name}`;
  const [value, set] = useState<T>(() => {
    const key = `${entry()} ${slot}`;
    return name && memory.has(key) ? (memory.get(key) as T) : first;
  });
  useEffect(() => {
    if (!name) return;
    let mark = entry();
    if (!mark) {
      mark = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      window.history.replaceState({ ...window.history.state, kept: mark }, "");
    }
    memory.set(`${mark} ${slot}`, value);
  }, [name, slot, value]);
  return [value, set];
}

/** A tool's result opens below its form, so the page moves to it when it arrives. One that Back brought back stays where it was read. */
export function useArrival(box: RefObject<HTMLElement | null>, result: unknown) {
  const seen = useRef(result);
  useEffect(() => {
    if (result && result !== seen.current) box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    seen.current = result;
  }, [box, result]);
}
