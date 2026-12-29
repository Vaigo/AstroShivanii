"use client";
import { useState } from "react";
import { birthOf, fmtDate, HERE_TZ, nowAt, type SadeSatiData, type Spell } from "./data";
import { Csv, PageHead, sname, Table, Tag, useTool, Wait, type ToolProps } from "./ui";

export const PHASE = { 1: ["पहला चरण, चंद्र से 12वीं", "First phase, 12th from the Moon"], 2: ["दूसरा चरण, चंद्र राशि पर", "Middle phase, over the Moon"], 3: ["तीसरा चरण, चंद्र से दूसरी", "Last phase, 2nd from the Moon"], 4: ["चंद्र से चौथी", "4th from the Moon"], 8: ["चंद्र से आठवीं", "8th from the Moon"] } as Record<number, [string, string]>;
const NAME = { sadesati: ["साढ़े साती", "Sade Sati"], dhaiya4: ["ढैया (चौथा शनि)", "Dhaiya (4th Saturn)"], dhaiya8: ["ढैया (आठवाँ शनि)", "Dhaiya (8th Saturn)"] } as const;
export const spellName = (s: Spell, hi: boolean) => NAME[s.name][hi ? 0 : 1];
/** The spell on this day and the part running in it; a retrograde pause leaves `part` empty. */
export function spellOn(d: SadeSatiData, day: string) {
  const spell = d.spells.find((s) => s.start <= day && day < s.end);
  return { spell, part: spell?.parts.find((p) => p.start <= day && day < p.end), next: d.spells.find((s) => s.start > day) };
}

export default function SadeSati({ client, hi }: ToolProps) {
  const { data, error } = useTool<SadeSatiData>("sadesati", birthOf(client));
  const today = nowAt(HERE_TZ());
  const [open, setOpen] = useState<string | null>(null);
  if (!data) return <Wait error={error} hi={hi} />;
  const born = Date.parse(client.dob), life = 100 * 31556952000, x = (iso: string) => ((Date.parse(iso.slice(0, 10)) - born) / life) * 100;
  const age = (iso: string) => Math.max(0, Math.floor((Date.parse(iso.slice(0, 10)) - born) / 31556952000));
  const { spell: now, part, next } = spellOn(data, today);
  const shown = data.spells.find((s) => s.start === open) ?? now ?? next ?? data.spells[data.spells.length - 1];
  const kind = (s: Spell) => (s.name === "sadesati" ? "sade" : "dhai");
  const sat = data.saturn;
  return (
    <section>
      <PageHead term="sadesati" title={hi ? "साढ़े साती और ढैया" : "Sade Sati and Dhaiya"} sub={hi ? `चंद्र राशि ${sname(data.moon_sign, hi)}। जन्म से 100 साल तक, शनि के हर प्रवेश की तारीख़ के साथ।` : `Moon sign ${sname(data.moon_sign, hi)}. From birth to age 100, with the date of every entry of Saturn.`}>
        <Csv hi={hi} name={`${client.name} ${hi ? "साढ़े साती" : "sade sati"}`} rows={() => [hi ? ["क्या", "चरण", "राशि", "कब से", "कब तक", "शनि के बिंदु", "सर्वाष्टक"] : ["Spell", "Phase", "Sign", "From", "To", "Saturn's points", "SAV"], ...data.spells.flatMap((s) => s.parts.map((p) => [spellName(s, hi), PHASE[p.phase][hi ? 0 : 1], sname(p.sign_index, hi), p.start.slice(0, 10), p.end.slice(0, 10), p.bav, p.sav]))]} />
      </PageHead>
      <div className={`wb-nowband ${now ? kind(now) : "free"}`}>
        <b>{now ? (part ? `${hi ? "अभी" : "Now"}: ${spellName(now, hi)}` : `${hi ? "अभी विराम" : "A pause in"}: ${spellName(now, hi)}`) : hi ? "अभी न साढ़े साती है, न ढैया" : "Neither Sade Sati nor Dhaiya now"}</b>
        {now && <span>{part ? `${PHASE[part.phase][hi ? 0 : 1]}, ${sname(part.sign_index, hi)}, ${fmtDate(part.end, hi)}${hi ? " तक" : " is its end"}. ` : hi ? "शनि वक्री होकर इन राशियों से बाहर है। " : "Saturn has stepped back out of these signs. "}{hi ? `पूरी ${fmtDate(now.end, hi)} को खत्म।` : `The whole spell ends ${fmtDate(now.end, hi)}.`}</span>}
        {next && <span>{hi ? `अगली: ${spellName(next, hi)}, ${fmtDate(next.start, hi)} से (आयु ${age(next.start)})।` : `Next: ${spellName(next, hi)} from ${fmtDate(next.start, hi)} (age ${age(next.start)}).`}</span>}
      </div>
      <div className="wb-saturn" role="group" aria-label={hi ? "जीवन रेखा" : "Life line"}>
        <div className="wb-saturn-line">
          {data.spells.map((s) => <button key={s.start} type="button" className={`${kind(s)}${shown === s ? " on" : ""}`} aria-pressed={shown === s} style={{ left: `${x(s.start)}%`, width: `${Math.max(1, x(s.end) - x(s.start))}%` }} onClick={() => setOpen(s.start)} aria-label={`${spellName(s, hi)} ${fmtDate(s.start, hi)}`}>
            {s.name === "sadesati" && s.parts.map((p) => <i key={p.start} className={`p${p.phase}`} style={{ left: `${((x(p.start) - x(s.start)) / (x(s.end) - x(s.start))) * 100}%`, width: `${((x(p.end) - x(p.start)) / (x(s.end) - x(s.start))) * 100}%` }} />)}
          </button>)}
          {x(today) > 0 && x(today) < 100 && <u style={{ left: `${x(today)}%` }}><span>{hi ? "आज" : "today"}</span></u>}
        </div>
        <div className="wb-ages">{Array.from({ length: 11 }, (_, i) => <span key={i} style={{ left: `${i * 10}%` }}>{i * 10}</span>)}</div>
        <p className="wb-key legend">{([["p1", "पहला चरण", "first"], ["p2", "दूसरा चरण", "middle"], ["p3", "तीसरा चरण", "last"], ["dh", "ढैया", "Dhaiya"]] as const).map(([k, h, e]) => <span key={k}><i className={k} aria-hidden="true" />{hi ? h : e}</span>)}<span className="far">{hi ? "नीचे के अंक आयु हैं। किसी पट्टी को दबाएँ।" : "Numbers are ages. Press a strip."}</span></p>
      </div>
      <div className="wb-split">
        <div className="wb-card">
          <header><h2>{spellName(shown, hi)} <small>{fmtDate(shown.start, hi)} – {fmtDate(shown.end, hi)}, {hi ? "आयु" : "age"} {age(shown.start)}–{age(shown.end)}</small></h2></header>
          <Table className="phases" head={hi ? ["चरण", "शनि की राशि", "कब से", "कब तक", "लग्न से भाव", "शनि के बिंदु"] : ["Phase", "Saturn's sign", "From", "To", "House", "Saturn's points"]} on={part?.start ?? null} rows={shown.parts.map((p) => ({ key: p.start, cells: [
            PHASE[p.phase][hi ? 0 : 1], sname(p.sign_index, hi), p.start === shown.start && shown.from_birth ? (hi ? "जन्म से" : "birth") : fmtDate(p.start, hi), fmtDate(p.end, hi), p.house, <><b className={p.bav >= 4 ? "up" : p.bav <= 2 ? "down" : ""}>{p.bav}</b> <span>/ {p.sav}</span></>,
          ] }))} />
          <p className="wb-hint in">{hi ? "एक ही चरण दो बार दिखे तो शनि वक्री होकर लौटा था। बिंदु 4 या ज़्यादा हों तो यह समय हल्का माना जाता है।" : "A phase shown twice means Saturn came back by retrograde motion. Four points or more are read as a lighter time."}</p>
        </div>
        <div className="wb-card wb-pad">
          <h2>{hi ? "इस कुंडली में शनि" : "Saturn in this chart"}</h2>
          <dl className="wb-dl"><div><dt>{hi ? "जन्म का शनि" : "At birth"}</dt><dd>{sname(sat.sign_index, hi)}, {hi ? `भाव ${sat.house}` : `house ${sat.house}`}</dd></div><div><dt>{hi ? "स्वामी" : "Rules"}</dt><dd>{(hi ? "भाव " : "houses ") + sat.rules.join(", ")}</dd></div><div><dt>{hi ? "स्थिति" : "Dignity"}</dt><dd>{sat.dignity.startsWith("Exalt") ? <Tag k="good">{hi ? "उच्च" : "Exalted"}</Tag> : sat.dignity.startsWith("Debil") ? <Tag k="bad">{hi ? "नीच" : "Debilitated"}</Tag> : sat.dignity.startsWith("Neutral") ? (hi ? "सामान्य" : "Neutral") : <Tag k="good">{hi ? "अपनी राशि" : "Own sign"}</Tag>}</dd></div></dl>
          <h2>{hi ? "पूरे जीवन में" : "In the whole life"}</h2>
          <ul className="wb-spells">{data.spells.map((s) => <li key={s.start}><button type="button" className={shown === s ? "on" : ""} onClick={() => setOpen(s.start)}><b>{spellName(s, hi)}</b><span>{fmtDate(s.start, hi)} – {fmtDate(s.end, hi)}</span></button></li>)}</ul>
        </div>
      </div>
    </section>
  );
}
