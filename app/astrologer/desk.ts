"use client";
/** The account behind the desk: questions to the server, the saved clients, and text that saves itself. */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getSiteToken, SiteApiError } from "@/lib/api/site";
import type { Client, DeskOptions } from "./data";

export interface Profile { name: string; line: string }
/** What the account has paid for. `until`: seconds, null = nothing paid yet. `price`: the next month's. */
export interface Pass { free: boolean; active: boolean; until: number | null; paid_months: number; price: number; intro_left: number; intro_price: number; full_price: number; autopay: Autopay }
/** The payment by itself every month. `debits`: the coming ones up to the first full price (while it is off: what it would take if turned on now). `retrying`: the last one failed and is tried again. */
export interface Autopay { on: boolean; retrying: boolean; offered: boolean; debits: Array<{ at: number; price: number }> }
/** What the account's files carry. `open`: the account chooses it, and it is `text` ("" = nothing); else it is our own. `waiting`: an order for it is not confirmed yet. */
export interface Mark { open: boolean; price: number; text: string; waiting: boolean }
export const MarkContext = createContext<Mark | null>(null);
export const useMark = () => useContext(MarkContext);
export interface DeskStart {
  user: { name: string; email: string }; clients: Client[]; profile: Profile | null; pass: Pass; mark: Mark;
  options: DeskOptions; limits: { clients: number; calls_per_day: number; calls_today: number };
}

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
/** Window events: the login ran out; the paid month ran out; ask again what failed; save what is still unsaved. */
export const SIGNED_OUT = "wb-signed-out", UNPAID = "wb-unpaid", AGAIN = "wb-again", FLUSH = "wb-flush";

/** The server writes seven nakshatras in a second way ("उत्तर आषाढ़"); on the desk each has the name the panchangs print. */
const STARS: Record<string, string> = { "पूर्व फाल्गुनी": "पूर्वा फाल्गुनी", "उत्तर फाल्गुनी": "उत्तरा फाल्गुनी", "स्वाती": "स्वाति", "पूर्व आषाढ़": "पूर्वाषाढ़ा", "उत्तर आषाढ़": "उत्तराषाढ़ा", "पूर्व भाद्रपद": "पूर्वा भाद्रपद", "उत्तर भाद्रपद": "उत्तरा भाद्रपद" };
function oneSpelling(x: unknown): unknown {
  if (Array.isArray(x)) x.forEach(oneSpelling);
  else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) {
    if (k === "name_hi" && typeof v === "string" && STARS[v]) (x as Record<string, unknown>)[k] = STARS[v];
    else oneSpelling(v);
  }
  return x;
}

export async function ask<T>(method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/v1/site/workbench/${path}`, {
      method, headers: { "Content-Type": "application/json", "X-Site-Token": getSiteToken() ?? "" },
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive: method === "PATCH" || method === "PUT", // a note saved while the page closes still arrives
    });
  } catch {
    throw new SiteApiError("OFFLINE", "The server could not be reached. Check the internet connection | सर्वर से कनेक्ट नहीं हो पाया। इंटरनेट कनेक्शन देखें");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    if (res.status === 401) window.dispatchEvent(new Event(SIGNED_OUT));
    if (res.status === 402) window.dispatchEvent(new Event(UNPAID));
    throw new SiteApiError(json?.error?.code ?? "ERROR", json?.error?.message ?? "Something went wrong. Try again | कुछ गड़बड़ हुई। फिर कोशिश करें");
  }
  return oneSpelling(json.data) as T;
}

const asked = new Map<string, Promise<unknown>>();
/** One calculation; the same question is asked once. */
export function call<T>(path: string, body: unknown): Promise<T> {
  const key = path + JSON.stringify(body);
  let hit = asked.get(key) as Promise<T> | undefined;
  if (!hit) {
    hit = ask<T>("POST", path, body);
    hit.catch(() => asked.delete(key));
    if (asked.size > 200) asked.clear();
    asked.set(key, hit);
  }
  return hit;
}
export const forget = () => asked.clear();
/** The saved charts have changed: what was worked out over all of them is asked again. */
export function forgetToday() { for (const k of asked.keys()) if (k.startsWith("today{")) asked.delete(k); window.dispatchEvent(new Event(AGAIN)); }

/** The chosen settings, and `choose` to change some of them: saved at once, then every open tool asks again. */
export interface Chosen { options: DeskOptions; choose: (p: Partial<DeskOptions>) => Promise<void> }
export const ChosenContext = createContext<Chosen | null>(null);
export const useChosen = () => useContext(ChosenContext)!;

/** Counts the "ask again" events, so that an effect with it in its list runs again. */
export function useAgain(): number {
  const [n, setN] = useState(0);
  useEffect(() => { const f = () => setN((x) => x + 1); window.addEventListener(AGAIN, f); return () => window.removeEventListener(AGAIN, f); }, []);
  return n;
}

/* ── text that saves itself ── */
const saving = new Set<Promise<unknown>>();
/** Saves everything still unsaved and waits for it. */
export async function settle() { window.dispatchEvent(new Event(FLUSH)); await Promise.allSettled([...saving]); }

export type SaveState = "" | "busy" | "ok" | "bad";
/** `push` a new value on every key press: it is saved a moment after the last one, and at once when the page is hidden or
 *  this part of the screen goes away. Saves go out one after the other, so an older text never lands on a newer one. */
export function useAutosave<T>(save: (v: T) => Promise<unknown>): { state: SaveState; push: (v: T) => void; flush: () => void } {
  const [state, setState] = useState<SaveState>("");
  const held = useRef<{ v: T } | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saver = useRef(save), last = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => { saver.current = save; });
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const now = held.current;
    if (!now) return;
    held.current = null;
    const run = saver.current;
    const job = last.current.then(() => run(now.v)).then(
      () => setState(held.current ? "busy" : "ok"),
      () => { held.current ??= now; setState("bad"); });
    last.current = job; saving.add(job);
    void job.finally(() => saving.delete(job));
  }, []);
  const push = useCallback((v: T) => { held.current = { v }; setState("busy"); clearTimeout(timer.current); timer.current = setTimeout(flush, 900); }, [flush]);
  useEffect(() => {
    const hidden = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener(FLUSH, flush); window.addEventListener(AGAIN, flush); window.addEventListener("pagehide", flush); document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener(FLUSH, flush); window.removeEventListener(AGAIN, flush); window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", hidden);
      flush();
    };
  }, [flush]);
  return { state, push, flush };
}
