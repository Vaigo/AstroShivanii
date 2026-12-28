"use client";
/** Pages of the printed kundli beside the first ones: Lal Kitab, any of the other dashas, and the matching with a second chart. */
import { useLayoutEffect, useRef } from "react";
import Chart from "./Chart";
import { fmtDate, GRAHAS, running, type ChartData, type Client, type LkChart, type LkData, type LkYear, type MilanData, type OneDasha } from "./data";
import { KOOTS, kootRows } from "./Koots";
import { dates, Debts, debtNote, Gifts, houseSigns, Marks, statesOf } from "./LalKitab";
import { degreesOf, retroOf, signsOf } from "./Main";
import { milanFacts, milanSigns, whyCut } from "./Milan";
import { bitName, dashaMarks } from "./OtherDasha";
import { Dot, G, gname, names, say, Table, type Style } from "./ui";
import { DASHAS } from "./words";

/** The inside of a page. When a chart has more to say than an A4 holds, all of it is set a little smaller: a page is never cut. */
export function Body({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let on = true;
    const fit = () => {
      const el = box.current;
      if (!el || !on) return;
      let z = 1;
      el.style.zoom = "1";
      // two pixels to spare: the printer's page is a hair shorter than the screen's
      const over = () => el.scrollHeight > el.clientHeight || (el.lastElementChild?.getBoundingClientRect().bottom ?? 0) > el.getBoundingClientRect().bottom - 2;
      while (z > 0.6 && over()) { z -= 0.02; el.style.zoom = z.toFixed(2); }
    };
    fit();
    void document.fonts.ready.then(fit);
    return () => { on = false; };
  });
  return <div className="body" ref={box}>{children}</div>;
}

export const Figure = ({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) => <figure>{children}<figcaption>{title}{sub && <small>{sub}</small>}</figcaption></figure>;

export function LkPage({ b, y, today, hi }: { b: LkData; y: LkYear; today: string; hi: boolean }) {
  const draw = (d: LkChart, label: string) => <Chart lagna={0} signs={houseSigns(d)} style="north" hi={hi} frame label={label} />;
  const now = b.cycle.find((r) => r.start <= today && today < r.end);
  return (
    <>
      <div className="pair"><Figure title={hi ? "जन्म की लाल किताब कुंडली" : "Lal Kitab birth chart"} sub={hi ? "लग्न हमेशा पहला घर" : "The lagna is always house 1"}>{draw(b, "LK")}</Figure>
        <Figure title={hi ? `वर्ष कुंडली, ${y.year}वाँ साल` : `Year chart, year ${y.year}`} sub={`${fmtDate(y.start, hi)} – ${fmtDate(y.end, hi)}`}>{draw(y, "LK year")}</Figure></div>
      <Table className="lastwraps" head={hi ? ["ग्रह", "घर", "स्थिति", "साथ में", "देखता है", "जागने की उम्र", "इस साल घर", "इस साल की स्थिति"] : ["Graha", "House", "State", "With", "Looks at", "Wakes at", "This year", "State this year"]}
        rows={GRAHAS.map((g) => { const s = b.planets[g], t = y.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, s.house, statesOf(s).map((x) => say(x, hi)).join(", ") || "–", names(s.with, hi) || "–", s.looks.map((l) => l.house).join(", ") || "–", s.wakes_at, t.house, statesOf(t).map((x) => say(x, hi)).join(", ") || "–"] }; })} />
      <div className="pair"><div><h3>{hi ? "ऋण" : "Debts"}</h3><Debts {...{ b, hi }} />{b.debts.length > 0 && <p className="tiny">{debtNote(b, hi)}</p>}</div>
        <div><h3>{hi ? "इस कुंडली की ख़ास बातें" : "What marks this chart"}</h3><Marks d={b} hi={hi} />{b.charity.length > 0 && <><h3>{hi ? "दान में सावधानी" : "Care with gifts"}</h3><Gifts {...{ b, hi }} /></>}
          {now && <><h3>{hi ? "35 साल के चक्र में अभी" : "Now, in the 35-year cycle"}</h3><p><Dot g={now.planet} /> <b>{gname(now.planet, hi)}</b> {fmtDate(now.start, hi)} – {fmtDate(now.end, hi)}</p></>}</div></div>
    </>
  );
}

export function LkCures({ b, hi }: { b: LkData; hi: boolean }) {
  return (
    <>
      {b.now.length > 0 && <div className="told"><h3>{hi ? "अभी इनके उपाय पहले करें" : "Do these remedies first now"}</h3>{b.now.map((n) => <p key={n.planet}><Dot g={n.planet} /> <b>{gname(n.planet, hi)}:</b> {dates(hi ? n.reason_hi : n.reason, hi)}</p>)}</div>}
      <div className="nine cures">{GRAHAS.map((g) => { const r = b.readings[g], now = b.now.some((n) => n.planet === g); return (
        <div key={g} className={now ? "now" : ""}><h3><span><Dot g={g} /> {gname(g, hi)}</span><small>{hi ? `घर ${b.houses[g]}` : `house ${b.houses[g]}`}</small></h3>
          <p>{say(r, hi)}</p><ul>{r.remedies.map((x) => <li key={x.en}>{say(x, hi)}</li>)}{r.avoid && <li className="no">{say(r.avoid, hi)}</li>}</ul></div>); })}</div>
      <p className="tiny">{hi ? "हरा निशान: यह करें। लाल निशान: इससे बचें।" : "Green mark: do this. Red mark: keep away from this."}</p>
    </>
  );
}

export function DashaPage({ id, d, dob, today, hi }: { id: string; d: OneDasha; dob: string; today: string; hi: boolean }) {
  const info = DASHAS.find((x) => x.id === id)!, list = d.periods.filter((p) => p.end_time > dob), n = Math.max(0, running(list, today)), head = [d.by === "sign" ? (hi ? "राशि" : "Sign") : id === "yogini" ? (hi ? "योगिनी" : "Yogini") : hi ? "ग्रह" : "Graha", hi ? "कब से" : "From", hi ? "कब तक" : "To"];
  const row = (p: OneDasha["periods"][number]) => ({ key: p.start_time, cells: [bitName(p, id, hi), fmtDate(p.start_time < dob ? dob : p.start_time, hi), fmtDate(p.end_time, hi)] });
  return (
    <>
      <p>{hi ? info.forHi : info.forEn} {dashaMarks(id, d, hi).join(", ")}{dashaMarks(id, d, hi).length > 0 && (hi ? "।" : ".")}{d.applies === false && (hi ? " यह शर्त इस कुंडली में पूरी नहीं होती।" : " This birth does not meet that condition.")}</p>
      <div className="pair"><div><h3>{hi ? "महादशा" : "Mahadasha"}</h3><Table head={head} on={list[n].start_time} rows={list.slice(0, 24).map(row)} /></div>
        <div>{list.slice(n, n + 2).map((m) => <div key={m.start_time}><h3>{hi ? `${bitName(m, id, hi)} की अंतर्दशाएँ` : `Antardashas of ${bitName(m, id, hi)}`}</h3><Table head={head} on={m.antardashas!.find((a) => a.start_time <= today && today < a.end_time)?.start_time} rows={m.antardashas!.filter((a) => a.end_time > dob).map(row)} /></div>)}</div></div>
    </>
  );
}

export function MilanPage({ data, boy, girl, charts, at, style, hi }: { data: MilanData; boy: Client; girl: Client; charts: { boy: ChartData; girl: ChartData }; at: string; style: Style; hi: boolean }) {
  const A = data.full.ashtakoot, rows = kootRows(A, milanSigns(charts.boy, charts.girl), hi), faults = [A.nadi.nadi_dosha === true && (hi ? "नाड़ी दोष" : "Nadi dosha"), A.bhakoot.score === 0 && (hi ? "भकूट दोष" : "Bhakoot dosha"), A.gana.score === 0 && (hi ? "गण दोष" : "Gana dosha")].filter(Boolean).join(", ");
  const who = (c: Client) => `${fmtDate(c.dob, hi)}, ${c.tob}, ${c.place.split(",")[0]}`;
  const draw = (c: ChartData, label: string) => <Chart lagna={c.lagna.sign_index} signs={signsOf(c)} degrees={degreesOf(c)} retro={retroOf(c)} style={style} hi={hi} frame label={label} />;
  return (
    <>
      <dl className="three">{[[hi ? "कुल गुण" : "Total", `${A.total} / 36`], [hi ? "नतीजा" : "Result", hi ? A.verdict_hi : A.verdict], [hi ? "दोष" : "Dosha", faults || (hi ? "कोई नहीं" : "None")]].map(([k, v]) => <div key={k as string}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="pair"><Figure title={`${hi ? "वर" : "Groom"}: ${boy.name}`} sub={who(boy)}>{draw(charts.boy, "Groom")}</Figure><Figure title={`${hi ? "वधू" : "Bride"}: ${girl.name}`} sub={who(girl)}>{draw(charts.girl, "Bride")}</Figure></div>
      <Table head={[rows[0][0], hi ? "किसका मेल" : "What it matches", rows[0][1], rows[0][2], rows[0][3]]} on={rows[9][0] as string} rows={rows.slice(1).map((r, i) => ({ key: r[0] as string, cells: [<b key="b">{r[0]}</b>, KOOTS[i]?.[hi ? 3 : 4] ?? "", r[1], r[2], <b key="p">{r[3]} / {r[4]}</b>] }))} />
      <Table className="wrap" head={hi ? ["और जाँच", "वर", "वधू", "नतीजा"] : ["Also checked", "Groom", "Bride", "Result"]} rows={milanFacts(data, charts.boy, charts.girl, at, hi).map(([k, a, b, c]) => ({ key: k, cells: [<b key="b">{k}</b>, a, b, c] }))} />
      {whyCut(data, hi).map((t) => <p key={t} className="tiny">{t}</p>)}
    </>
  );
}
