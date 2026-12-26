"use client";
/** Search over the whole desk: a tool, a question, a graha, a house, a varga, a yoga, a word, a setting or a saved chart. */
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChartData, Client } from "./data";
import { entriesOf, find, type Open } from "./search";
import { GROUPS } from "./Settings";
import { say, useAnswer } from "./ui";

const ROWS = GROUPS.flatMap((g) => g.rows);
const TRY: Array<[string, string]> = [["मंगल दोष", "Mangal dosha"], ["शनि", "Saturn"], ["भाव 7", "House 7"], ["नवांश", "Navamsha"], ["साढ़े साती", "Sade Sati"], ["काल सर्प", "Kala Sarpa"]];

export default function Find({ client, chart, clients, hi, open, close }: { client: Client; chart: ChartData | null; clients: Client[]; hi: boolean; open: (o: Open) => void; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null), list = useRef<HTMLUListElement>(null), [q, setQ] = useState("");
  const { data } = useAnswer("yoga", client, !!chart);
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal(); }, []);
  const entries = useMemo(() => entriesOf(chart, data, clients, ROWS, hi), [chart, data, clients, hi]);
  const got = find(entries, q);
  /** Up and down walk the list; from the first one back to the box. */
  const step = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const all = list.current?.querySelectorAll("button"), n = i + (e.key === "ArrowDown" ? 1 : -1);
    if (n < 0) box.current?.querySelector("input")?.focus(); else all?.[Math.min(n, all.length - 1)]?.focus();
  };
  return (
    <dialog ref={box} className="wb-finder" onClose={close} onClick={(e) => e.target === box.current && close()} aria-label={hi ? "खोजें" : "Search"}>
      <div>
        <form onSubmit={(e) => { e.preventDefault(); if (got[0]) open(got[0].open); }}>
          <input className="wb-search" autoFocus type="search" enterKeyHint="go" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => step(e, -1)} placeholder={hi ? "टूल, ग्रह, योग, शब्द या नाम" : "A tool, graha, yoga, word or name"} aria-label={hi ? "खोजें" : "Search"} />
          <button type="button" className="wb-link" onClick={close}>{hi ? "बंद करें" : "Close"}</button>
        </form>
        {!q.trim() ? <div className="wb-chips"><span>{hi ? "जैसे:" : "Try:"}</span>{TRY.map(([h, e]) => <button key={e} type="button" onClick={() => setQ(hi ? h : e)}>{hi ? h : e}</button>)}</div>
          : got.length ? <ul ref={list}>{got.map((e, i) => <li key={e.key}><button type="button" onClick={() => open(e.open)} onKeyDown={(k) => step(k, i)}><b>{say(e.name, hi)}</b><i className="wb-tag">{say(e.kind, hi)}</i>{e.note && <span>{e.note}</span>}</button></li>)}</ul>
            : <p className="wb-empty" role="status">{hi ? "इस नाम से कुछ नहीं मिला। हिंदी या रोमन, दोनों में लिख सकते हैं।" : "Nothing by this name. You can write it in Hindi or in roman letters."}</p>}
      </div>
    </dialog>
  );
}
