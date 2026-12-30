"use client";
/** The card of a pressed word: what it is, how to read it, and what it comes to in the open chart. */
import { useEffect, useRef, useState } from "react";
import { pickMessageLang } from "@/lib/hindi-labels";
import { nowAt, TOOLS, type ChartData, type Client } from "./data";
import { tellerOf } from "./inchart";
import { termOf } from "./terms";
import { say, Switch, useAnswer } from "./ui";
import { useHelp } from "./Term";

export interface Asked { id: string; at: DOMRect }

export function WordCard({ asked, client, chart, turned, tool, go, close, hi }: { /** the page counts from elsewhere; this card stays with the birth lagna */ turned: boolean; asked: Asked; client: Client; chart: ChartData | null; tool: string; go: (t: string) => void; close: () => void; hi: boolean }) {
  const box = useRef<HTMLDialogElement>(null), { set, words } = useHelp();
  const t = termOf(asked.id)!, teller = chart ? tellerOf(asked.id) : undefined;
  const { data, error, busy } = useAnswer(teller?.path ?? "bal", client, !!teller?.path);
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal(); }, []);
  // beside the word: under it, or above it when the room below is short
  const [spot] = useState(() => { const { left, top, bottom } = asked.at, W = window.innerWidth, H = window.innerHeight, up = H - bottom < 330 && top > H - bottom; return { "--x": `${Math.max(12, Math.min(left, W - 412))}px`, "--room": `${Math.max(up ? top : H - bottom, 260) - 20}px`, ...(up ? { "--down": `${H - top + 8}px`, "--up": "auto" } : { "--up": `${bottom + 8}px`, "--down": "auto" }) } as React.CSSProperties; });
  const here = !teller || !chart ? "" : teller.path && (!data || busy) ? (error ? pickMessageLang(error, hi) : hi ? "हिसाब हो रहा है" : "Working it out") : teller.tell({ c: chart, hi, at: nowAt(chart.tz), dob: client.dob }, data);
  const full = teller && teller.tool !== tool ? TOOLS.find((x) => x.id === teller.tool) : undefined;
  return (
    <dialog ref={box} className="wb-word" style={spot} onClose={close} onClick={(e) => e.target === box.current && close()} aria-labelledby="wb-word-name">
      <div>
        <header><h2 id="wb-word-name">{say(t, hi)}</h2><button type="button" className="wb-link" onClick={close}>{hi ? "बंद करें" : "Close"}</button></header>
        <dl>
          <div><dt>{hi ? "यह क्या है" : "What it is"}</dt><dd>{say(t.what, hi)}</dd></div>
          <div><dt>{hi ? "कैसे पढ़ें" : "How to read it"}</dt><dd>{say(t.how, hi)}</dd></div>
          {here && <div className="here"><dt>{turned ? (hi ? "जन्म लग्न से" : "From the birth lagna") : hi ? "इस कुंडली में" : "In this chart"}</dt><dd aria-live="polite">{here}</dd></div>}
        </dl>
        <footer>
          {full && <button type="button" className="wb-get" onClick={() => { close(); go(full.id); }}>{hi ? `${full.hi} खोलें` : `Open ${full.en}`}</button>}
          {words && <button type="button" className="wb-link" onClick={() => { set({ words: false }); close(); }}>{hi ? "यह मदद बंद करें" : "Turn this help off"}</button>}
        </footer>
      </div>
    </dialog>
  );
}

/** The help's own switches, on the Settings page. */
export function HelpSettings({ hi, tour }: { hi: boolean; tour: () => void }) {
  const { words, glance, big, set } = useHelp(), state: Array<["on" | "off", string]> = [["on", hi ? "दिखाएँ" : "Show"], ["off", hi ? "न दिखाएँ" : "Hide"]];
  const rows = [
    { k: "words" as const, on: words, b: hi ? "“यह क्या है?”" : "“What is this?”", s: hi ? "नीचे बिंदी वाले शब्द दबाने पर उनका मतलब और इस कुंडली का नतीजा खुलता है।" : "Dotted words open with their meaning and what they come to in the chart." },
    { k: "glance" as const, on: glance, b: hi ? "“एक नज़र में”" : "“At a glance”", s: hi ? "हर टूल के ऊपर उस कुंडली का नतीजा, तीन-चार लाइन में।" : "On top of each tool, what it shows for this chart in three or four lines." },
  ];
  return (
    <section className="wb-card"><header><h2>{hi ? "पढ़ने में आसानी" : "Easier to read"}</h2></header>
      <div className="wb-option"><div><b>{hi ? "अक्षरों का साइज़" : "Size of the letters"}</b><small>{hi ? "बड़े अक्षरों में हर टूल का पेज थोड़ा बड़ा दिखता है। PDF और इमेज पर असर नहीं पड़ता।" : "Larger letters make every tool's page a little bigger. The PDF and the pictures stay as they are."}</small></div><div><Switch value={big ? "big" : "usual"} set={(v) => set({ big: v === "big" })} label={hi ? "अक्षरों का साइज़" : "Size of the letters"} options={[["usual", hi ? "सामान्य" : "Usual"], ["big", hi ? "बड़े" : "Larger"]]} /></div></div>
      {rows.map((r) => <div key={r.k} className="wb-option"><div><b>{r.b}</b><small>{r.s}</small></div><div><Switch value={r.on ? "on" : "off"} set={(v) => set({ [r.k]: v === "on" })} label={r.b} options={state} /></div></div>)}
      <div className="wb-option"><div><b>{hi ? "डेस्क का टूर" : "Tour of the desk"}</b><small>{hi ? "पाँच क़दम में डेस्क कैसे चलाएँ। यह मदद इसी ब्राउज़र में याद रहती है।" : "How to use the desk, in five steps. These choices are kept in this browser."}</small></div><div><button type="button" className="wb-get" onClick={tour}>{hi ? "फिर से देखें" : "See it again"}</button></div></div>
    </section>
  );
}
