"use client";

import { useEffect, useEffectEvent, useRef } from "react";

/** Gives an in-page UI state (a tool's result screen, a calendar's month
 *  view …) its own browser-history entry, so the Back button unwinds that
 *  state instead of leaving the page entirely. Without this, a visitor who
 *  came straight from the homepage and is three interactions deep inside a
 *  tool gets dumped all the way back to the homepage by a single Back press.
 *
 *  When `active` flips false→true an entry is pushed (preserving Next.js
 *  App Router's own history.state keys); pressing Back then fires `onBack`
 *  — which must clear that state — and stays on the page. The next Back
 *  leaves the page normally. Mirrors the pattern already used by the
 *  turant-uttar multi-step flow. */
export function useBackStep(active: boolean, key: string, onBack: () => void) {
  const activeRef = useRef(false);
  // Effect Event: the popstate listener always calls the caller's latest
  // onBack without being re-registered when that function changes.
  const handleBack = useEffectEvent(() => onBack());

  useEffect(() => {
    if (active && !activeRef.current && !window.history.state?.[key]) {
      window.history.pushState({ ...window.history.state, [key]: true }, "");
    }
    activeRef.current = active;
  }, [active, key]);

  useEffect(() => {
    const onPop = () => {
      if (activeRef.current && !window.history.state?.[key]) {
        handleBack();
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [key]);
}

/** The same for a tool of several screens (form, preview, payment, result): every screen gets an entry of its own, `key` holding
 *  its name, and the tool's popstate listener shows the screen of the entry Back leads to. `passing`: a screen only passed
 *  through (computing), which gets none. Nothing is written for the screen the page starts with: a tool come back to starts
 *  with its form and takes up its saved session a moment later, and entries written in between had to be pressed away again. */
export function useStepHistory(step: string, key: string, passing: boolean) {
  const first = useRef(step), seen = useRef(step);
  useEffect(() => {
    if (seen.current === step) return;
    seen.current = step;
    const at = window.history.state?.[key];
    if (passing || at === step || (step === first.current && !at)) return;
    window.history.pushState({ ...window.history.state, [key]: step }, "");
  }, [step, key, passing]);
}
