"use client";
/** One person with all those proposed for them, side by side: whom to look at first. The full match is one press away. */
import { useState } from "react";
import ClientForm from "./ClientForm";
import { birthOf, fmtDate, type Client, type MilanManyData, type Proposed } from "./data";
import { manyLines } from "./glance";
import { KOOTS, toneOf } from "./Koots";
import { pickMessageLang } from "@/lib/hindi-labels";
import { Term } from "./Term";
import { Csv, Failed, Glance, SendText, Switch, Table, Tag, useTool, Wait } from "./ui";

/** The server takes no more in one question. */
const MOST = 20;
/** Whether a client is the bride, and whom they were matched with: kept in this browser, the others by their ids only. */
interface Kept { girl: boolean; ids: string[] }
const KEY = "wb-milan", all = (): Record<string, Kept> => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; } };
export function useMatches(id: string): [Kept, (p: Partial<Kept>) => void] {
  const [kept, set] = useState<Kept>(() => all()[id] ?? { girl: false, ids: [] });
  return [kept, (p) => set((k) => { const next = { ...k, ...p }; try { localStorage.setItem(KEY, JSON.stringify({ ...all(), [id]: next })); } catch { /* it holds until the page closes */ } return next; })];
}

/** The word each koota opens. */
const TERM: Record<string, string> = { tara: "kootatara", graha_maitri: "maitri" };

export interface Match { c: Client; r: Proposed; /** what stands against it, in the words of the full match */ faults: string[] }
function faultsOf(r: Proposed, mine: boolean, girl: boolean, hi: boolean): string[] {
  const A = r.ashtakoot, theirs = r.mangal.has_mangal_dosha, his = girl ? theirs : mine;
  return [A.nadi.score === 0 && (hi ? "नाड़ी दोष" : "Nadi dosha"), A.bhakoot.score === 0 && (hi ? "भकूट दोष" : "Bhakoot dosha"), A.gana.score === 0 && (hi ? "गण दोष" : "Gana dosha"),
    mine !== theirs && (his ? (hi ? "मंगल दोष सिर्फ़ वर में" : "Mangal dosha: groom only") : hi ? "मंगल दोष सिर्फ़ वधू में" : "Mangal dosha: bride only"),
    r.rajju_dosha && (hi ? "एक ही रज्जु" : "Same rajju"), r.vedha_dosha && (hi ? "वेध" : "Vedha")].filter((x) => x !== false);
}
/** The two houses the Moon signs stand from each other: "6-8". */
const axis = (r: Proposed) => { const n = Number(r.ashtakoot.bhakoot.difference); return `${Math.min(n, 14 - n)}-${Math.max(n, 14 - n)}`; };

interface Props { client: Client; others: Client[]; kept: Kept; keep: (p: Partial<Kept>) => void; hi: boolean; /** saves charts; null while the examples are shown */ save: ((l: Array<Omit<Client, "id">>) => Promise<Client[]>) | null; open: (id: string) => void }
export function MilanMany({ client, others, kept, keep, hi, save, open }: Props) {
  const { girl } = kept, chosen = kept.ids.flatMap((id) => others.find((c) => c.id === id) ?? []).slice(0, MOST), ids = chosen.map((c) => c.id);
  const [panel, setPanel] = useState<"" | "pick" | "new">(chosen.length ? "" : others.length || !save ? "pick" : "new"), [order, setOrder] = useState<"gunas" | "clean">("gunas");
  const { data, error, busy } = useTool<MilanManyData>("milan/many", chosen.length ? { one: birthOf(client), girl, others: chosen.map(birthOf) } : null);
  /** An answer with the people it was asked for: the ticks may already say something else. */
  const [held, setHeld] = useState<{ d: MilanManyData; chosen: Client[]; girl: boolean } | null>(null);
  if (data && !busy && !error && held?.d !== data) setHeld({ d: data, chosen, girl });
  const WHO = girl ? [hi ? "वधू" : "Bride", hi ? "वर" : "Groom"] : [hi ? "वर" : "Groom", hi ? "वधू" : "Bride"];
  const mine = held?.d.one.mangal.has_mangal_dosha ?? false;
  const list: Match[] = held ? held.chosen.map((c, i) => ({ c, r: held.d.others[i], faults: faultsOf(held.d.others[i], mine, held.girl, hi) })) : [];
  const total = (m: Match) => m.r.ashtakoot.total;
  list.sort((a, b) => (order === "clean" ? a.faults.length - b.faults.length : 0) || total(b) - total(a) || a.faults.length - b.faults.length);
  const born = (c: Client) => `${fmtDate(c.dob, hi)}, ${c.place.split(",")[0]}`, clean = hi ? "दोष नहीं मिला" : "No dosha found";
  const fine = hi ? "ठीक" : "Fine";
  /** Everything seen for one pair, in one order: the columns of the table, and the squares of a card on a phone. */
  const checks = ({ r }: Match): Array<{ id: string; name: string; of?: number; k: "good" | "mid" | "bad"; v: React.ReactNode }> => {
    const t = r.mangal, theirs = t.has_mangal_dosha, his = held!.girl ? theirs : mine, gap = Math.abs(r.papa - held!.d.one.papa);
    return [...KOOTS.map(([k, h, e]) => { const { score, max } = r.ashtakoot[k]; return { id: TERM[k] ?? k, name: hi ? h : e, of: max, k: score === 0 && ["nadi", "bhakoot", "gana"].includes(k) ? "bad" as const : score < max / 2 ? "mid" as const : "good" as const, v: k === "bhakoot" && score === 0 ? <>0 <small>({axis(r)})</small></> : score }; }),
      { id: "mangal", name: hi ? "मंगल दोष" : "Mangal dosha", k: mine !== theirs ? "bad" : "good", v: mine !== theirs ? (his ? (hi ? "सिर्फ़ वर में" : "Groom only") : hi ? "सिर्फ़ वधू में" : "Bride only") : theirs ? (hi ? "दोनों में, कटता है" : "Both: cancels") : t.manglik_from_lagna || t.manglik_from_moon ? (hi ? "कट गया" : "Cancelled") : hi ? "नहीं है" : "None" },
      { id: "rajju", name: hi ? "रज्जु" : "Rajju", k: r.rajju_dosha ? "bad" : "good", v: r.rajju_dosha ? (hi ? "एक ही" : "Same") : fine }, { id: "starvedha", name: hi ? "वेध" : "Vedha", k: r.vedha_dosha ? "bad" : "good", v: r.vedha_dosha ? (hi ? "है" : "Yes") : fine },
      { id: "papasamya", name: hi ? "पाप अंतर" : "Papa gap", k: gap > 2 ? "mid" : "good", v: gap }];
  };
  const message = [`*${hi ? `रिश्तों का मिलान: ${client.name}` : `Matching: ${client.name}`}*`, hi ? "36 में से गुण, फिर दोष" : "Gunas of 36, then the doshas", "", ...list.map((m, i) => `${i + 1}. ${m.c.name}: ${total(m)}, ${m.faults.join(", ") || clean}`)].join("\n");
  const sheet = () => [[hi ? "नाम" : "Name", hi ? "जन्म तारीख़" : "Birth date", hi ? "समय" : "Time", hi ? "स्थान" : "Place", hi ? "गुण (36 में से)" : "Gunas (of 36)", ...KOOTS.map(([, h, e]) => (hi ? h : e)), hi ? "दोष" : "Doshas", hi ? "पाप अंक का अंतर" : "Difference of papa points"],
    ...list.map((m) => [m.c.name, m.c.dob, m.c.tob, m.c.place, total(m), ...KOOTS.map(([k]) => m.r.ashtakoot[k].score), m.faults.join(", ") || clean, Math.abs(m.r.papa - held!.d.one.papa)])];
  const toggle = (id: string) => keep({ ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] });
  const full = ids.length >= MOST, show = held && chosen.length > 0 && !error;
  return (
    <>
      <div className="wb-card wb-rishta">
        <div><small>{WHO[0]}</small><b>{client.name}</b><span>{fmtDate(client.dob, hi)}, {client.tob}</span></div>
        <button type="button" className="wb-get" onClick={() => keep({ girl: !girl })}>{hi ? `यह ${WHO[1]} हैं` : `This is the ${WHO[1].toLowerCase()}`}</button>
        <div className="who"><small>{hi ? `${WHO[1]} पक्ष के रिश्ते` : `Proposals, ${WHO[1].toLowerCase()}'s side`}</small><b>{chosen.length}</b><span>{hi ? `एक बार में ${MOST} तक` : `up to ${MOST} at once`}</span></div>
        <div className="do"><button type="button" className="wb-get" aria-expanded={panel === "pick"} onClick={() => setPanel(panel === "pick" ? "" : "pick")}>{hi ? "सेव कुंडलियों में से चुनें" : "Choose from saved charts"}</button>
          <button type="button" className="wb-new" aria-expanded={panel === "new"} disabled={!save || full} onClick={() => setPanel(panel === "new" ? "" : "new")}>{hi ? "नया रिश्ता जोड़ें" : "Add a new proposal"}</button></div>
        {!save && <p className="wb-hint">{hi ? "ये उदाहरण हैं। पहले ‘नई कुंडली’ से अपने क्लाइंट की कुंडली सेव करें, फिर उनके रिश्ते यहीं से जोड़ें।" : "These are examples. First save your client's chart with ‘New chart’, then add the proposals here."}</p>}
      </div>
      {panel === "pick" && <Picker {...{ others, ids, full, toggle, hi }} close={() => setPanel("")} />}
      {panel === "new" && save && !full && <Adder {...{ save, hi }} close={() => setPanel("")} added={(c) => { if (c.id !== client.id && !ids.includes(c.id)) keep({ ids: [...ids, c.id] }); }} />}
      {chosen.length > 0 && error && <Failed error={error} hi={hi} />}
      {chosen.length > 0 && !held && !error && <Wait error="" hi={hi} />}
      {show && <div className={busy ? "wb-busy" : ""}>
        <Glance hi={hi} lines={manyLines(list, mine, held.girl, hi)} />
        <div className="wb-clock left wb-order"><Switch value={order} set={setOrder} label={hi ? "क्रम" : "Order"} options={[["gunas", hi ? "ज़्यादा गुण पहले" : "Most gunas"], ["clean", hi ? "कम दोष पहले" : "Fewest doshas"]]} /><Csv hi={hi} name={`${client.name} ${hi ? "रिश्तों का मिलान" : "proposals"}`} rows={sheet} /><SendText hi={hi} text={message} /></div>
        <div className="wb-card wb-wideonly"><Table className="rishte" press={open} head={[hi ? "नाम" : "Name", hi ? "गुण" : "Gunas", ...(list.length ? checks(list[0]) : []).map((c) => <span key={c.id}><Term id={c.id}>{c.name}</Term>{c.of && <small>/{c.of}</small>}</span>), ""]}
          rows={list.map((m, i) => ({ key: m.c.id, cells: [<><b>{i + 1}. {m.c.name}</b><span>{born(m.c)}</span></>, <em key="g" className={toneOf(total(m))}>{total(m)}<small>/36</small></em>, ...checks(m).map((c) => <Tag key={c.id} k={c.k}>{c.v}</Tag>),
            <button key="x" type="button" className="wb-link" aria-label={hi ? `${m.c.name}: लिस्ट से हटाएँ` : `Take ${m.c.name} off the list`} title={hi ? "लिस्ट से हटाएँ" : "Take off the list"} onClick={(e) => { e.stopPropagation(); toggle(m.c.id); }}>×</button>] }))} /></div>
        <div className="wb-phoneonly"><div className="wb-dates wb-rishte">{list.map((m, i) => (
          <button key={m.c.id} type="button" onClick={() => open(m.c.id)}><b>{i + 1}. {m.c.name}</b><em className={toneOf(total(m))}>{total(m)}<small>/36</small></em><span>{born(m.c)}</span>
            {[checks(m).slice(0, 8), checks(m).slice(8)].map((part, n) => <span key={n} className={n ? "more" : "koots"}>{part.map((c) => <span key={c.id}><small>{c.name}</small><Tag k={c.k}>{c.v}{c.of && typeof c.v === "number" ? `/${c.of}` : ""}</Tag></span>)}</span>)}</button>))}</div></div>
        <p className="wb-hint">{hi ? "नाम दबाएँ: पूरा मिलान, दोनों की कुंडली और चल रही दशा खुलेगी। यह क्रम फ़ैसला नहीं है: दोष कटता है या नहीं, यह दोनों कुंडलियों से देखें।" : "Press a name for the full match, both charts and the running dashas. This order is not a decision: whether a dosha is cancelled is seen from the two charts."}</p>
      </div>}
    </>
  );
}

/** The saved charts with ticks; those already ticked when it opens stand first. */
function Picker({ others, ids, full, toggle, hi, close }: { others: Client[]; ids: string[]; full: boolean; toggle: (id: string) => void; hi: boolean; close: () => void }) {
  const [q, setQ] = useState(""), [first] = useState(ids), SHOWN = 60;
  const found = others.filter((c) => `${c.name} ${c.place} ${c.dob}`.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => Number(first.includes(b.id)) - Number(first.includes(a.id)));
  return (
    <section className="wb-card wb-picker"><header><h2>{hi ? "किन-किन से मिलाना है?" : "Whom to match with?"}{ids.length > 0 && ` (${ids.length})`}</h2><button type="button" className="wb-link" onClick={close}>{hi ? "हो गया" : "Done"}</button></header>
      {others.length > 8 && <input className="wb-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={hi ? "नाम, शहर या साल खोजें" : "Search name, city or year"} aria-label={hi ? "खोजें" : "Search"} />}
      <ul>{found.slice(0, SHOWN).map((c) => { const on = ids.includes(c.id); return <li key={c.id}><label className="wb-tick"><input type="checkbox" checked={on} disabled={!on && full} onChange={() => toggle(c.id)} /><span><b>{c.name}</b><small>{fmtDate(c.dob, hi)}, {c.tob} · {c.place.split(",")[0]}</small></span></label></li>; })}</ul>
      {!found.length && <p className="wb-empty">{others.length ? (hi ? "इस नाम की कोई कुंडली नहीं मिली।" : "No chart with this name.") : hi ? "अभी कोई दूसरी कुंडली सेव नहीं है।" : "No other chart is saved yet."}</p>}
      {found.length > SHOWN && <p className="wb-hint in">{hi ? `${found.length} में से पहली ${SHOWN} दिख रही हैं। नाम लिखकर खोजें।` : `The first ${SHOWN} of ${found.length}. Type a name to find the others.`}</p>}
      {full && <p className="wb-hint in">{hi ? `${MOST} चुन लिए हैं। कोई और जोड़ना हो तो पहले किसी को हटाएँ।` : `${MOST} are chosen. Take one off to add another.`}</p>}
    </section>
  );
}

/** The form for one proposal after another: it stays open, empty again, after each. */
function Adder({ save, added, hi, close }: { save: NonNullable<Props["save"]>; added: (c: Client) => void; hi: boolean; close: () => void }) {
  const [n, setN] = useState(0), [busy, setBusy] = useState(false), [bad, setBad] = useState(""), [last, setLast] = useState("");
  const put = async (f: Partial<Client>) => {
    setBusy(true); setBad(""); setLast("");
    try { const [c] = await save([f as Omit<Client, "id">]); added(c); setLast(c.name); setN(n + 1); } catch (e) { setBad(pickMessageLang((e as Error).message, hi)); }
    setBusy(false);
  };
  return (
    <section className="wb-card wb-adder"><header><h2>{hi ? "नया रिश्ता" : "New proposal"}</h2><button type="button" className="wb-link" onClick={close}>{hi ? "हो गया" : "Done"}</button></header>
      <div>{last && <p className="wb-saved" role="status">{hi ? `${last}: लिस्ट में जुड़ गया, कुंडली भी सेव है। अगला रिश्ता भरें।` : `${last} is on the list and saved. Fill in the next one.`}</p>}
        {bad && <p className="wb-err" role="alert">{bad}</p>}
        <ClientForm key={n} old={null} hi={hi} busy={busy} save={(f) => void put(f)} submit={hi ? "लिस्ट में जोड़ें" : "Add to the list"} />
        <p className="wb-hint">{hi ? "जन्म समय न पता हो तो ऊपर ‘नक्षत्र, तारीख़ या नाम’ से मिलाएँ।" : "If the birth time is not known, match with ‘Star, date or name’ above."}</p></div>
    </section>
  );
}
