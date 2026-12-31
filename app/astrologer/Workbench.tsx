"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import DeskIcon from "./DeskIcon";
import PlaceSearch, { type Place } from "@/components/PlaceSearch";
import { useI18n } from "@/lib/i18n";
import { pickMessageLang } from "@/lib/hindi-labels";
import Ashtak from "./Ashtak";
import { placeNow, useBack } from "./back";
import Bal from "./Bal";
import type { Pick } from "./Chart";
import { DashaFull, DashaGlance, DashaPanel, DashaTake, useDasha } from "./Dasha";
import { birthOf, fmtDate, isLmt, lmtOf, SAMPLE_CLIENTS, TOOL_GROUPS, TOOLS, type ChartData, type Client, type DeskOptions } from "./data";
import { AGAIN, ask, call, ChosenContext, forget, forgetToday, MarkContext, UNPAID, useAgain, type DeskStart, type Profile } from "./desk";
import { readJhd, saveJhd } from "./download";
import Events from "./Events";
import Eclipse from "./Eclipse";
import Find from "./Find";
import Gochar from "./Gochar";
import { WordCard, type Asked } from "./Help";
import Jaimini from "./Jaimini";
import Kp from "./Kp";
import LalKitab from "./LalKitab";
import Main from "./Main";
import Medini from "./Medini";
import Milan from "./Milan";
import Muhurta from "./Muhurta";
import Numbers from "./Numbers";
import OtherDasha from "./OtherDasha";
import Panchang from "./Panchang";
import Post from "./Post";
import Pay, { daysLeft, untilText } from "./Pay";
import Prashna from "./Prashna";
import Report from "./Report";
import SadeSati from "./SadeSati";
import Sbc from "./Sbc";
import Settings from "./Settings";
import SkyFind from "./SkyFind";
import SkyMonth from "./SkyMonth";
import Special from "./Special";
import Start, { Count, Siblings } from "./Start";
import Sudarshana from "./Sudarshana";
import { HelpContext, useEasy } from "./Term";
import Today, { useToday } from "./Today";
import Topic from "./Topic";
import Tour from "./Tour";
import type { Turn } from "./turn";
import Two from "./Two";
import { Csv, Failed, PageHead, type Style } from "./ui";
import Vargas from "./Vargas";
import Varsh from "./Varsh";
import Yoga from "./Yoga";

export default function Workbench({ start, leave }: { start: DeskStart; leave: () => void }) {
  const { lang, setLang } = useI18n();
  const hi = lang === "hi";
  const [mine, setMine] = useState<Client[]>(start.clients);
  const examples = !mine.length, clients = examples ? SAMPLE_CLIENTS : mine;
  const [me, setMe] = useState<Profile>(start.profile ?? { name: start.user.name, line: "" });
  /** What a page that was loaded again, or come back to, opens with. */
  const [was] = useState(placeNow);
  const [cid, setCid] = useState(was?.cid ?? "");
  const [loaded, setLoaded] = useState<{ id: string; data: ChartData } | null>(null);
  const [error, setError] = useState("");
  /** The emails about the auto-payment link to #payment, where it is stopped. */
  const [tool, setTool] = useState(() => (start.pass.free ? (was?.tool === "pay" ? "all" : was?.tool ?? "all") : window.location.hash === "#payment" ? "pay" : was?.tool ?? "all")), [aim, setAim] = useState(was?.aim ?? "");
  const [easy, setEasy] = useEasy(), [asked, setAsked] = useState<Asked | null>(null), [finding, setFinding] = useState(false), [touring, setTouring] = useState(!easy.toured);
  useEffect(() => { if (window.location.hash === "#payment") window.history.replaceState(window.history.state, "", window.location.pathname); }, []);
  const [options, setOptions] = useState<DeskOptions>(start.options);
  const [second, setSecond] = useState("D9");
  const [pick, setPick] = useState<Pick>(null);
  /** What the open chart's houses are counted from; another chart starts from its own lagna. */
  const [turnOf, setTurnOf] = useState<{ id: string; turn: Turn }>({ id: "", turn: null });
  const [drawer, setDrawer] = useState<"" | "list" | "new" | "edit">("");
  const [pass, setPass] = useState(start.pass);
  const [mark, setMark] = useState(start.mark);
  const [ending] = useState(() => (pass.free || !pass.active || !pass.until ? 99 : daysLeft(pass.until)));
  const again = useAgain();
  useEffect(() => { const f = () => setPass((p) => ({ ...p, active: false })); window.addEventListener(UNPAID, f); return () => window.removeEventListener(UNPAID, f); }, []);
  const client = clients.find((c) => c.id === cid) ?? clients[0], turn = turnOf.id === client.id ? turnOf.turn : null, setTurn = (t: Turn) => { setTurnOf({ id: client.id, turn: t }); setPick(null); };

  const change = async (id: string, p: Partial<Client>) => {
    const d = await ask<{ client: Client }>("PATCH", `clients/${id}`, p);
    setMine((l) => l.map((c) => (c.id === id ? d.client : c)));
    if (p.dob ?? p.tob ?? p.timezone ?? p.tz) forgetToday();
  };
  const add = async (list: Array<Omit<Client, "id">>) => {
    const d = await ask<{ clients: Client[] }>("POST", "clients", { clients: list }), ids = new Set(d.clients.map((c) => c.id));
    setMine((l) => [...d.clients.filter((c, i) => d.clients.findIndex((x) => x.id === c.id) === i), ...l.filter((c) => !ids.has(c.id))]);
    setCid(d.clients[0].id); go("main"); setDrawer("");
    forgetToday();
  };
  const remove = async (id: string | null) => {
    await ask("DELETE", id ? `clients/${id}` : "clients");
    setMine((l) => (id ? l.filter((c) => c.id !== id) : []));
    forgetToday();
  };

  // changes go out one after the other, each with everything chosen so far
  const chosen = useRef(start.options), saving = useRef<Promise<unknown>>(Promise.resolve());
  const choose = (p: Partial<DeskOptions>): Promise<void> => {
    const looks = Object.keys(p).every((k) => k === "chart"), next = { ...chosen.current, ...p };
    chosen.current = next;
    if (looks) setOptions(next);
    const job = saving.current.then(async () => {
      try { await ask("PUT", "options", next); }
      catch (e) { if (!looks && chosen.current === next) chosen.current = options; throw e; }
      setOptions(chosen.current);
      if (!looks) { forget(); window.dispatchEvent(new Event(AGAIN)); }
    });
    saving.current = job.catch(() => {});
    return job;
  };
  const style: Style = options.chart, setStyle = (chart: Style) => { choose({ chart }).catch(() => { /* the style still holds until the page closes */ }); };

  // a birth that was changed is another question: its old chart never stands under the new details
  const { id, dob, tob, lat, lon, tz } = client, birth = [id, dob, tob, lat, lon, tz].join();
  useEffect(() => {
    if (!pass.active) return;
    let live = true;
    call<ChartData>("chart", birthOf({ dob, tob, lat, lon, tz } as Client))
      .then((data) => { if (live) { setLoaded({ id: birth, data }); setError(""); setPick(null); } })
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [birth, id, dob, tob, lat, lon, tz, again, pass.active]);
  const paying = !pass.active || tool === "pay";
  const chart = !paying && loaded?.id === birth ? loaded.data : null;
  const dasha = useDasha(chart), work = useToday(clients, examples, pass.active);
  const main = useRef<HTMLDivElement>(null);
  const busy = !!drawer || !!asked || finding, walk = touring && !busy && !!chart && tool === "main", toured = () => { setTouring(false); setEasy({ toured: true }); };
  const back = useBack({ tool: paying ? "pay" : tool, aim: paying ? "" : aim, over: busy || walk, cid: client.id }, main, (t, a) => { setTool(t); setAim(a); },
    () => { if (drawer) setDrawer(""); else if (finding) setFinding(false); else if (asked) setAsked(null); else toured(); });
  /** `a`: what the tool should open with: a question, a yoga, a varga. */
  function go(t: string, a = "") { back.leaving(); setTool(t); setAim(a); main.current?.scrollTo(0, 0); }
  const seek = () => setFinding(true), tour = () => { go("main"); setTouring(true); };
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, dialog") || document.querySelector("dialog[open]")) return; e.preventDefault(); setFinding(true); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  const same = { client, hi, style, setStyle };
  const account = <Account user={start.user} hi={hi} leave={() => { back.forgetAll(); leave(); }} pass={pass} add={() => { setDrawer(""); go("pay"); }} />;

  return (
    <ChosenContext value={{ options, choose }}><MarkContext value={mark}><HelpContext value={{ ...easy, hi, ask: (id, at) => setAsked({ id, at }), set: setEasy }}><div className={`wb${easy.big ? " big" : ""}`} lang={lang}>
      <nav className="wb-rail" aria-label={hi ? "टूल" : "Tools"}>
        <button type="button" className="wb-brand" onClick={() => go("all")}><b>{hi ? "ज्योतिष डेस्क" : "Jyotish Desk"}</b><small>{hi ? "ज्योतिषाचार्य शिवानी" : "Astrologer Shivanii"}</small></button>
        <button type="button" className="wb-find" onClick={seek}>{hi ? "खोजें" : "Search"}<kbd aria-hidden="true">/</kbd></button>
        <button type="button" className={`wb-set wb-allof${tool === "today" ? " on" : ""}`} aria-current={tool === "today" ? "page" : undefined} onClick={() => go("today")}><DeskIcon name="today" size={18} />{hi ? "आज का काम" : "Today's work"}{work.near > 0 && <Count n={work.near} hi={hi} />}</button>
        <button type="button" className={`wb-set wb-allof wb-every${tool === "all" ? " on" : ""}`} aria-current={tool === "all" ? "page" : undefined} onClick={() => go("all")}><DeskIcon name="all" size={18} />{hi ? `सभी टूल (${TOOLS.length})` : `All tools (${TOOLS.length})`}</button>
        <Rail {...{ tool, go, hi }} />
        <button type="button" className={`wb-set${tool === "settings" ? " on" : ""}`} aria-current={tool === "settings" ? "page" : undefined} onClick={() => go("settings")}><DeskIcon name="settings" size={18} />{hi ? "सेटिंग" : "Settings"}</button>
        {account}
      </nav>

      <div className="wb-body">
        <header className="wb-top">
          <button type="button" className={`wb-client${(tool === "main" && chart) || tool === "all" ? " home" : ""}`} onClick={() => setDrawer("list")} aria-haspopup="dialog">
            <b className="mine">{hi ? "मेरी कुंडलियाँ" : "My charts"}</b><b className="name">{client.name}</b><span>{fmtDate(client.dob, hi)}, {client.tob} · {client.place.split(",")[0]}</span><i>{hi ? "बदलें" : "Change"}</i><DeskIcon name="down" size={18} stroke={2.4} />
          </button>
          <button type="button" className="seek" aria-label={hi ? "खोजें" : "Search"} onClick={seek}><DeskIcon name="search" size={22} stroke={2} /></button>
          <button type="button" className="wb-new" aria-label={hi ? "नई कुंडली" : "New chart"} onClick={() => setDrawer("new")}><DeskIcon name="plus" size={22} stroke={2.4} /><span className="full">{hi ? "नई कुंडली" : "New chart"}</span></button>
          <button type="button" className="wb-pdf" aria-current={tool === "report" ? "page" : undefined} onClick={() => go("report")}>{hi ? "PDF रिपोर्ट" : "PDF report"}</button>
          <button type="button" className="wb-exit set" aria-current={tool === "settings" ? "page" : undefined} onClick={() => go("settings")}>{hi ? "सेटिंग" : "Settings"}</button>
          <button type="button" className="wb-exit wb-letters" aria-pressed={easy.big} title={hi ? "बड़े अक्षर" : "Larger letters"} aria-label={hi ? "बड़े अक्षर" : "Larger letters"} onClick={() => setEasy({ big: !easy.big })}>{hi ? "अ" : "A"}<sup>{easy.big ? "−" : "+"}</sup></button>
          <button type="button" className="wb-lang" aria-label={hi ? "English" : "हिंदी"} onClick={() => setLang(hi ? "en" : "hi")}><span className="full">{hi ? "English" : "हिंदी"}</span><span className="brief">{hi ? "EN" : "हिं"}</span></button>
          <Link href="/" className="wb-exit">{hi ? "वेबसाइट" : "Website"}</Link>
        </header>

        <main className="wb-main" ref={main}>
          {paying && <Pay key={pass.paid_months} pass={pass} hi={hi} saved={mine.length} onPaid={(p) => { setPass(p); setError(""); go(pass.active && p.autopay.on && !pass.autopay.on ? "pay" : "all"); }} onStop={(p) => { setPass(p); go("pay"); }} />}
          {!paying && pass.autopay.retrying && <p className="wb-ending">{hi ? "इस महीने का पेमेंट बैंक से नहीं हो पाया।" : "Your bank did not let this month's payment through."} <button type="button" className="wb-link" onClick={() => go("pay")}>{hi ? "क्या करें, देखें" : "See what to do"}</button></p>}
          {!paying && !pass.autopay.on && ending <= 5 && pass.until === start.pass.until && <p className="wb-ending">{hi ? `डेस्क का महीना ${untilText(pass.until!, hi)} को पूरा होगा।` : `Your desk month ends on ${untilText(pass.until!, hi)}.`} <button type="button" className="wb-link" onClick={() => go("pay")}>{hi ? `अगला महीना जोड़ें, ₹${pass.price}` : `Add the next month, ₹${pass.price}`}</button></p>}
          {!paying && error && <Failed error={error} hi={hi} />}
          {!paying && !chart && !error && tool !== "all" && tool !== "today" && tool !== "post" && <p className="wb-wait">{hi ? "कुंडली बन रही है" : "Making the chart"}</p>}
          {!paying && tool === "all" && <Start {...{ client, clients, chart, examples, hi, account, go, tour }} near={work.near} choose={setCid} list={() => setDrawer("list")} make={() => setDrawer("new")} find={seek} />}
          {!paying && tool !== "main" && <Siblings {...{ tool, go, hi }} />}
          {!paying && tool === "today" && <div className="wb-tool"><Today {...{ work, clients, client, examples, hi, go, change }} open={(id, t) => { setCid(id); go(t); }} /></div>}
          {!paying && tool === "post" && <div className="wb-tool"><Post key={aim} {...{ client, hi, me, setMe, aim, go }} /></div>}
          {chart && tool === "main" && (
            <Main {...{ chart, client, hi, style, setStyle, second, setSecond, pick, setPick, turn, setTurn, go }} find={seek} edit={examples ? null : () => setDrawer("edit")} note={examples ? null : (note) => change(client.id, { note })} maha={dasha.path[0]} openMaha={(p) => { dasha.open(0, p); go("dasha"); }} openAntar={(m, a) => { dasha.into(m, a); go("dasha"); }}
              dasha={<DashaPanel key={client.id} d={dasha} dob={client.dob} hi={hi} onFull={() => go("dasha")} />} />
          )}
          {chart && tool === "dasha" && <><div className="wb-wideonly"><DashaFull {...{ chart, client, hi }} d={dasha} /></div><div className="wb-phoneonly"><PageHead term="vimshottari" title={hi ? "विंशोत्तरी दशा" : "Vimshottari dasha"}><DashaTake {...{ chart, client, hi }} d={dasha} /></PageHead><DashaGlance {...{ chart, client, hi }} d={dasha} /><DashaPanel key={client.id} d={dasha} dob={client.dob} hi={hi} /></div></>}
          {chart && <div key={client.id} className="wb-tool">
            {tool === "varga" && <Vargas {...same} chart={chart} deep={aim} into={(v) => go("varga", v)} open={(v) => { setSecond(v); go("main"); }} />}
            {tool === "numbers" && <Numbers {...same} {...{ chart, go }} />}
            {tool === "two" && <Two {...same} {...{ chart, clients }} />}
            {tool === "topic" && <Topic key={aim} {...same} {...{ chart, go, aim }} />}
            {tool === "yoga" && <Yoga key={aim} {...same} {...{ chart, aim }} />}
            {tool === "otherdasha" && <OtherDasha {...same} chart={chart} />}
            {tool === "kp" && <Kp {...same} />}
            {tool === "lalkitab" && <LalKitab {...same} />}
            {tool === "medini" && <Medini {...{ hi, style, setStyle, add }} />}
            {tool === "muhurta" && <Muhurta {...same} clients={clients} />}
            {tool === "prashna" && <Prashna {...same} />}
            {tool === "panchang" && <Panchang {...same} {...{ chart, go }} />}
            {tool === "gochar" && <Gochar key={aim} {...same} {...{ chart, turn, aim }} />}
            {tool === "skyfind" && <SkyFind {...same} {...{ chart, go }} />}
            {tool === "skymonth" && <SkyMonth {...same} go={go} />}
            {tool === "eclipse" && <Eclipse {...same} chart={chart} />}
            {tool === "sadesati" && <SadeSati {...same} />}
            {tool === "shadbala" && <Bal {...same} chart={chart} />}
            {tool === "ashtak" && <Ashtak {...same} chart={chart} />}
            {tool === "jaimini" && <Jaimini {...same} />}
            {tool === "milan" && <Milan {...same} chart={chart} clients={clients} />}
            {tool === "varsh" && <Varsh {...same} chart={chart} />}
            {tool === "special" && <Special {...same} chart={chart} />}
            {tool === "events" && <Events {...same} chart={chart} save={examples ? null : (events) => change(client.id, { events })} />}
            {tool === "sudarshana" && <Sudarshana {...same} />}
            {tool === "sbc" && <Sbc {...same} />}
            {tool === "settings" && <Settings {...same} {...{ chart, tour }} />}
            {tool === "report" && <Report {...same} {...{ chart, clients, me, setMe, setMark }} advise={examples ? null : (advice) => change(client.id, { advice })} />}
          </div>}
        </main>

        <nav className="wb-tabs" aria-label={hi ? "मुख्य टूल" : "Main tools"}>
          {[["main", "कुंडली", "Chart"], ["dasha", "दशा", "Dasha"], ["gochar", "गोचर", "Transits"], ["panchang", "पंचांग", "Panchang"], ["all", "सभी टूल", "All tools"]].map(([t, h, e], _, tabs) => {
            const on = tool === t || (t === "all" && !tabs.some(([x]) => x === tool));
            return <button key={t} type="button" className={on ? "on" : ""} aria-current={on ? "page" : undefined} onClick={() => go(t)}><i><DeskIcon name={t} size={23} stroke={on ? 2 : 1.7} /></i>{hi ? h : e}</button>;
          })}
        </nav>
      </div>

      {drawer && <Drawer mode={drawer} setMode={setDrawer} clients={clients} examples={examples} limit={start.limits.clients} cid={client.id} hi={hi}
        pick={(c) => { setCid(c); setDrawer(""); }} add={add} change={change} remove={remove} account={account} />}
      {finding && <Find {...{ client, chart, clients, hi }} close={() => setFinding(false)} open={(o) => {
        setFinding(false);
        if (o.to === "tool") go(o.tool, o.aim);
        else if (o.to === "word") setAsked({ id: o.id, at: new DOMRect(window.innerWidth / 2 - 200, 90, 0, 0) });
        else if (o.to === "client") setCid(o.id);
        else { go("main"); if (o.to === "varga") setSecond(o.varga); else { setTurn(null); setPick(o.to === "graha" ? { graha: o.graha } : { house: o.house }); } }
      }} />}
      {asked && <WordCard key={asked.id} {...{ asked, client, chart, tool, go, hi }} turned={!!turn && tool === "main"} close={() => setAsked(null)} />}
      {walk && <Tour hi={hi} end={toured} />}
    </div></HelpContext></MarkContext></ChosenContext>
  );
}

/** The tools that stand by themselves over and under the groups. */
const ALONE = ["settings", "today"];
/** The tools at the left. One group stands open, the one of the tool on the screen unless another was pressed; the others say in small what they hold, so nothing hides under the edge of the screen. */
function Rail({ tool, go, hi }: { tool: string; go: (t: string) => void; hi: boolean }) {
  const [pressed, setPressed] = useState({ tool: "", group: "" });
  const own = TOOL_GROUPS.find((g) => !ALONE.includes(tool) && g.tools.some((t) => t.id === tool))?.en ?? "", open = pressed.tool === tool ? pressed.group : own;
  return TOOL_GROUPS.map((g) => {
    const tools = g.tools.filter((t) => !ALONE.includes(t.id)), on = open === g.en;
    return (
      <div key={g.en} className={`wb-group${own === g.en ? " own" : ""}`}>
        <button type="button" className="wb-groupname" aria-expanded={on} onClick={() => setPressed({ tool, group: on ? "" : g.en })}><Icon name={g.icon} size={18} strokeWidth={2} /><b>{hi ? g.hi : g.en}</b><DeskIcon name="down" size={16} stroke={2.2} />{!on && <small>{tools.map((t) => (hi ? t.hi : t.en)).join(", ")}</small>}</button>
        {on && tools.map((t) => <button key={t.id} type="button" className={`tool${tool === t.id ? " on" : ""}`} aria-current={tool === t.id ? "page" : undefined} onClick={() => go(t.id)}><DeskIcon name={t.id} size={18} />{hi ? t.hi : t.en}</button>)}
      </div>
    );
  });
}

function Account({ user, hi, leave, pass, add }: { user: DeskStart["user"]; hi: boolean; leave: () => void; pass: DeskStart["pass"]; add: () => void }) {
  const { on, retrying, debits } = pass.autopay;
  return <p className="wb-account"><b>{user.name || user.email}</b>{user.name && <span>{user.email}</span>}
    {!pass.free && pass.active && <><span>{retrying ? (hi ? "पेमेंट की फिर कोशिश होगी" : "Payment is tried again") : on ? `${hi ? "अगला पेमेंट" : "Next payment"} ${untilText(debits[0].at, hi)}, ₹${debits[0].price}` : hi ? `डेस्क ${untilText(pass.until!, hi)} तक` : `Desk until ${untilText(pass.until!, hi)}`}</span><button type="button" onClick={add}>{on ? (hi ? "ऑटो-पेमेंट" : "Auto-payment") : hi ? "अगला महीना जोड़ें" : "Add a month"}</button></>}
    <button type="button" onClick={leave}>{hi ? "लॉगआउट" : "Log out"}</button></p>;
}

interface DrawerProps {
  mode: "list" | "new" | "edit"; setMode: (m: "" | "list" | "new") => void; clients: Client[]; examples: boolean; limit: number; cid: string; hi: boolean; account: React.ReactNode;
  pick: (id: string) => void; add: (c: Array<Omit<Client, "id">>) => Promise<void>; change: (id: string, p: Partial<Client>) => Promise<void>; remove: (id: string | null) => Promise<void>;
}
function Drawer({ mode, setMode, clients, examples, limit, cid, hi, account, pick, add, change, remove }: DrawerProps) {
  const [q, setQ] = useState("");
  const [asking, setAsking] = useState("");
  const [editing, setEditing] = useState<Client | null>(mode === "edit" ? clients.find((c) => c.id === cid) ?? null : null);
  const [bad, setBad] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal(); }, []);
  const found = clients.filter((c) => `${c.name} ${c.place} ${c.dob}`.toLowerCase().includes(q.trim().toLowerCase()));
  /** One change on the server: the buttons wait, and an error stays on the screen. */
  async function run(job: () => Promise<void>) {
    setBusy(true); setBad("");
    try { await job(); } catch (e) { setBad(pickMessageLang((e as Error).message, hi)); }
    setBusy(false); setAsking("");
  }
  async function load(files: FileList | null) {
    const list = await Promise.all([...(files ?? [])].slice(0, 500).map(async (f) => ({ f, c: readJhd(f.name, f.size > 20_000 ? "" : await f.text()) })));
    const good = list.flatMap((x) => x.c ?? []), wrong = list.filter((x) => !x.c).map((x) => x.f.name);
    if (good.length) await run(() => add(good));
    if (wrong.length) setBad(hi ? `ये फ़ाइलें नहीं खुलीं: ${wrong.slice(0, 5).join(", ")}` : `These files did not open: ${wrong.slice(0, 5).join(", ")}`);
  }
  const turn = (m: "" | "list" | "new") => { setBad(""); setAsking(""); setEditing(null); setMode(m); };
  return (
    <dialog ref={box} className="wb-drawer" onClose={() => setMode("")} onClick={(e) => e.target === box.current && setMode("")} aria-label={hi ? "कुंडलियाँ" : "Charts"}>
      <div>
        <header>
          <div className="wb-switch" role="group"><button type="button" aria-pressed={mode === "list"} onClick={() => turn("list")}>{hi ? "मेरी कुंडलियाँ" : "My charts"}</button><button type="button" aria-pressed={mode === "new"} onClick={() => turn("new")}>{hi ? "नई कुंडली" : "New chart"}</button></div>
          <button type="button" className="wb-link" onClick={() => setMode("")}>{hi ? "बंद करें" : "Close"}</button>
        </header>
        {bad && <p className="wb-err big" role="alert">{bad}</p>}
        {mode === "new" || editing ? (
          <ClientForm key={editing?.id ?? "new"} old={editing} hi={hi} busy={busy} save={(f) => run(async () => { if (editing) { await change(editing.id, f); if (mode === "edit") setMode(""); else setEditing(null); } else await add([f as Omit<Client, "id">]); })} back={editing ? () => (mode === "edit" ? setMode("") : turn("list")) : undefined} />
        ) : (
          <>
            <input className="wb-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={hi ? "नाम, शहर या साल खोजें" : "Search name, city or year"} aria-label={hi ? "खोजें" : "Search"} />
            {examples && <p className="wb-hint">{hi ? "ये उदाहरण हैं। अपनी पहली कुंडली सेव करते ही ये हट जाएँगे।" : "These are examples. They go away when you save your first chart."}</p>}
            <ul>
              {found.map((c) => (
                <li key={c.id} className={c.id === cid ? "on" : ""}>
                  <button type="button" onClick={() => pick(c.id)}><b>{c.name}</b><span>{fmtDate(c.dob, hi)}, {c.tob} · {c.place}</span></button>
                  {!examples && (asking === c.id
                    ? <button type="button" className="wb-del" disabled={busy} onClick={() => run(() => remove(c.id))}>{hi ? "हाँ, हटाएँ" : "Yes, delete"}</button>
                    : <><button type="button" className="wb-link" aria-label={hi ? "सुधारें" : "Edit"} onClick={() => { setBad(""); setEditing(c); }}><DeskIcon name="edit" size={19} /><span>{hi ? "सुधारें" : "Edit"}</span></button><button type="button" className="wb-link" aria-label={hi ? "हटाएँ" : "Delete"} onClick={() => setAsking(c.id)}><DeskIcon name="bin" size={19} /><span>{hi ? "हटाएँ" : "Delete"}</span></button></>)}
                </li>
              ))}
              {!found.length && <li className="wb-empty">{hi ? "इस नाम की कोई कुंडली नहीं मिली।" : "No chart with this name."}</li>}
            </ul>
            <div className="wb-files">
              <label className="wb-get">{hi ? ".jhd फ़ाइलें खोलें" : "Open .jhd files"}<input type="file" accept=".jhd" multiple disabled={busy} onChange={(e) => { void load(e.target.files).finally(() => { e.target.value = ""; }); }} /></label>
              <button type="button" className="wb-get" onClick={() => saveJhd(clients.find((c) => c.id === cid)!)}>{hi ? "यह कुंडली .jhd में सेव करें" : "Save this chart as .jhd"}</button>
              {!examples && <Csv hi={hi} name={hi ? "मेरी कुंडलियाँ" : "My charts"} rows={() => [hi ? ["नाम", "जन्म तारीख़", "समय", "स्थान", "अक्षांश", "देशांतर", "UTC से घंटे", "नोट", "सलाह"] : ["Name", "Birth date", "Time", "Place", "Latitude", "Longitude", "Hours from UTC", "Notes", "Advice"], ...clients.map((c) => [c.name, c.dob, c.tob, c.place, c.lat, c.lon, c.tz, c.note, c.advice])]} />}
            </div>
            <p className="wb-hint">{hi ? "पहले से जगन्नाथ होरा चलाते हैं? वहाँ सेव की हुई कुंडलियाँ (.jhd फ़ाइलें) यहाँ एक साथ खोल लें, दोबारा भरनी नहीं पड़ेंगी।" : "Already use Jagannatha Hora? Open the charts you saved there (.jhd files) here all at once, with nothing to type again."}</p>
            <div className="wb-mine">
              {!examples && <p className="wb-hint">{hi ? `सेव कुंडलियाँ: ${clients.length}, ज़्यादा से ज़्यादा ${limit}। ये सिर्फ़ आपके अकाउंट में दिखती हैं।` : `Saved charts: ${clients.length} of ${limit}. Only your account shows them.`} {asking === "all"
                ? <button type="button" className="wb-del" disabled={busy} onClick={() => run(() => remove(null))}>{hi ? `हाँ, सभी ${clients.length} हटाएँ` : `Yes, delete all ${clients.length}`}</button>
                : <button type="button" className="wb-link" onClick={() => setAsking("all")}>{hi ? "सब हटाएँ" : "Delete all"}</button>}</p>}
              {account}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

/** A new chart, or the corrections of a saved one: then only what changed is sent. */
function ClientForm({ old, hi, busy, save, back }: { old: Client | null; hi: boolean; busy: boolean; save: (f: Partial<Client>) => void; back?: () => void }) {
  const [name, setName] = useState(old?.name ?? ""); const [dob, setDob] = useState(old?.dob ?? ""); const [tob, setTob] = useState(old?.tob ?? "");
  const [was] = useState<Place | null>(old && { label: old.place, lat: old.lat, lon: old.lon, tzName: old.timezone ?? "" });
  const [place, setPlace] = useState<Place | null>(was);
  // an old birth may be written in the place's own sun time: then the clock is the longitude's, not a zone's
  const wasLmt = !!old && isLmt(old), [lmt, setLmt] = useState(wasLmt), early = lmt || (dob !== "" && dob < "1956-01-01");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!place) return;
    // the server works out the birth's own offset from the zone's name, summer time and old local times included
    const moved = place !== was;
    const where = { ...(moved ? { place: place.label, lat: place.lat, lon: place.lon } : {}), ...(moved || lmt !== wasLmt ? (lmt ? { tz: lmtOf(place.lon), timezone: null } : { timezone: place.tzName }) : {}) };
    save({ name: name.trim(), dob, tob, ...where });
  }
  return (
    <form onSubmit={submit}>
      <label className="form-group"><span className="form-label">{hi ? "नाम" : "Name"}</span><input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} pattern=".*\S.*" /></label>
      <div className="wb-two">
        <label className="form-group"><span className="form-label">{hi ? "जन्म तारीख़" : "Date of birth"}</span><input className="form-input" type="date" value={dob} onChange={(e) => setDob(e.target.value)} min="1800-01-01" max="2399-12-31" required /></label>
        <label className="form-group"><span className="form-label">{hi ? "जन्म समय" : "Time of birth"}</span><input className="form-input" type="time" value={tob} onChange={(e) => setTob(e.target.value)} required /></label>
      </div>
      <PlaceSearch value={place} onSelect={setPlace} />
      {early && <div className="wb-lmt"><label className="wb-tick"><input type="checkbox" checked={lmt} onChange={(e) => { setLmt(e.target.checked); if (!e.target.checked && !place?.tzName) setPlace(null); /* its zone is not known: the city is chosen again */ }} />{hi ? "जन्म समय उसी जगह की स्थानीय (सूर्य) घड़ी का है" : "The time is the place's own local (sun) time"}</label>
        <p className="wb-hint">{hi ? "पुराने जन्मों के लिए: भारत में 1906 से पहले, मुंबई में 1955 और कोलकाता में 1948 तक भी कई जगह स्थानीय समय लिखा जाता था। चिह्न नहीं लगाएँ तो उस तारीख़ का सरकारी समय अपने आप लगता है।" : "For old births: in India before 1906, and in Bombay until 1955 and Calcutta until 1948, local time was often what was written. Without the tick the official time of that date is used."}</p></div>}
      <button type="submit" className="wb-new" disabled={!place || busy}>{old ? (hi ? "सुधार सेव करें" : "Save the changes") : hi ? "कुंडली बनाएँ और सेव करें" : "Make and save the chart"}</button>
      {back && <button type="button" className="wb-link" onClick={back}>{hi ? "रहने दें" : "Cancel"}</button>}
      {!old && <p className="wb-hint">{hi ? "किसी की जन्म जानकारी उनकी सहमति से ही सेव करें।" : "Save a person's birth details only with their consent."}</p>}
    </form>
  );
}
