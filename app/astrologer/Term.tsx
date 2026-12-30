"use client";
/** "यह क्या है?": a word that opens its own card. The card itself is in Help.tsx; here is only the button and the reader's choice. */
import { createContext, useContext, useState } from "react";
import { termAt, termOf } from "./terms";

/** What this browser remembers: words that open, the summary on top of a tool, larger letters, and whether the tour was seen. */
export interface Easy { words: boolean; glance: boolean; big: boolean; toured: boolean }
const KEY = "wb-easy", FIRST: Easy = { words: true, glance: true, big: false, toured: false };
export function useEasy(): [Easy, (p: Partial<Easy>) => void] {
  const [easy, setEasy] = useState<Easy>(() => { try { return { ...FIRST, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return FIRST; } });
  const set = (p: Partial<Easy>) => setEasy((e) => { const next = { ...e, ...p }; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* it holds until the page closes */ } return next; });
  return [easy, set];
}

export interface Help extends Easy { hi: boolean; ask: (id: string, at: DOMRect) => void; set: (p: Partial<Easy>) => void }
/** Printed pages carry plain words: nothing to press on paper. */
export const NO_HELP: Help = { ...FIRST, words: false, glance: false, hi: true, ask: () => {}, set: () => {} };
export const HelpContext = createContext(NO_HELP);
export const useHelp = () => useContext(HelpContext);

/** A dotted word; with `chip`, the small "यह क्या है?" beside a page's title. Without help it is only its text. */
export function Term({ id, chip, children }: { id: string; chip?: boolean; children?: React.ReactNode }) {
  const { words, hi, ask } = useHelp(), t = termOf(id);
  if (!words || !t) return <>{children}</>;
  return (
    <button type="button" className={chip ? "wb-what" : "wb-term"} aria-haspopup="dialog" title={hi ? "यह क्या है?" : "What is this?"} onClick={(e) => { e.stopPropagation(); ask(id, e.currentTarget.getBoundingClientRect()); }}>
      {chip ? (hi ? "यह क्या है?" : "What is this?") : children}
    </button>
  );
}
/** A table head or heading: it opens its card when it is one of the words we explain. */
export function Word({ children }: { children: string }) {
  const id = termAt(children);
  return id ? <Term id={id}>{children}</Term> : <>{children}</>;
}
