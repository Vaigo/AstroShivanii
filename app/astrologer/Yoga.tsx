"use client";
import { useEffect, useRef, useState } from "react";
import { birthOf, fmtDate, mod12, nowAt, type ChartData, type FoundYoga, type Graha, type YogaData } from "./data";
import { signsOf } from "./Main";
import { makersOf, POWER, powerOf, timesOf } from "./read";
import { yogaLines } from "./glance";
import { ChartCard, Csv, G, Glance, gname, PageHead, say, sname, StyleSwitch, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { WHY } from "./words";

const lordsText = (t: { lords: Graha[] }, hi: boolean) => (t.lords.length === 1 ? `${gname(t.lords[0], hi)} ${hi ? "महादशा" : "mahadasha"}` : t.lords.map((g) => gname(g, hi)).join(", "));

/** `aim`: the yoga the reader came for, formed or not. */
export default function Yoga({ client, chart, hi, style, setStyle, aim }: ToolProps & { chart: ChartData; aim: string }) {
  const { data, error } = useTool<YogaData>("yoga", birthOf(client));
  const [seen, setView] = useState<"found" | "absent" | null>(null);
  const [group, setGroup] = useState("");
  const [open, setOpen] = useState(aim);
  const [typed, setQ] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null), here = !!data;
  useEffect(() => { if (here && aim && window.matchMedia("(max-width: 900px)").matches) card.current?.scrollIntoView({ block: "start" }); }, [here, aim]);
  if (!data) return <Wait error={error} hi={hi} />;
  const wanted = data.absent.find((y) => y.id === aim), view = seen ?? (wanted ? "absent" : "found"), q = typed ?? (wanted ? (hi ? wanted.hi : wanted.en) : "");
  const at = nowAt(client.tz), maha = chart.dasha.maha;
  const source = view === "found" ? data.found : data.absent;
  const listed = data.found.filter((y) => !group || y.group === group);
  const missing = data.absent.filter((y) => (!group || y.group === group) && `${y.hi} ${y.en}`.toLowerCase().includes(q.trim().toLowerCase()));
  const speaksIn = (y: FoundYoga) => timesOf(makersOf(y), maha).some((t) => t.full && t.from <= at && at < t.to);
  const chosen = data.found.find((y) => y.id === open) ?? data.found.find((y) => !y.silent && y.tone === "good" && powerOf(y, data.planets) === "strong" && speaksIn(y)) ?? data.found.find((y) => !y.silent && y.tone === "good" && powerOf(y, data.planets) === "strong") ?? data.found[0];
  const makers = makersOf(chosen), L = chart.lagna.sign_index, signs = signsOf(chart);
  const word = (y: FoundYoga) => POWER[powerOf(y, data.planets)];
  const good = data.found.filter((y) => y.tone === "good" && !y.silent).length, hard = data.found.filter((y) => y.tone === "hard" && !y.silent).length;
  const all = timesOf(makers, maha), next = all.filter((t) => t.to > at);
  // on a phone the yoga opens below the list, so the page goes to it
  const show = (id: string) => { setOpen(id); if (window.matchMedia("(max-width: 900px)").matches) requestAnimationFrame(() => card.current?.scrollIntoView({ block: "start" })); };
  const pick = (v: "found" | "absent") => { setView(v); setGroup(""); };
  return (
    <section>
      <PageHead term="yoga" title={hi ? "योग" : "Yogas"} sub={hi ? `128 शास्त्रीय योगों में से ${data.found.length} बने हैं: ${good} शुभ, ${hard} कष्ट वाले, बाक़ी मिले-जुले।` : `${data.found.length} of 128 classical yogas are formed: ${good} good, ${hard} difficult, the rest mixed.`}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "योग" : "yogas"}`} rows={() => [hi ? ["योग", "वर्ग", "किससे बना", "बल", "नियम", "फल", "आगे की दशाएँ"] : ["Yoga", "Group", "Made by", "Strength", "Rule", "Result", "Coming periods"],
          ...data.found.map((y) => [hi ? y.hi : y.en, say(data.groups.find((g) => g.id === y.group)!, hi), makersOf(y).map((g) => gname(g, hi)).join(", "), say(word(y), hi), hi ? y.rule_hi : y.rule_en, hi ? y.result_hi : y.result_en,
            timesOf(makersOf(y), maha).filter((t) => t.to > at).slice(0, 4).map((t) => `${lordsText(t, hi)} ${t.from.slice(0, 10)}`).join("; ")])]} />
      </PageHead>
      <Glance hi={hi} lines={yogaLines(data, chart, at, hi)} />
      <div className="wb-yogabar">
        <Switch value={view} set={pick} label={hi ? "कौन से योग" : "Which yogas"} options={[["found", hi ? `बने हुए (${data.found.length})` : `Formed (${data.found.length})`], ["absent", hi ? `जो नहीं बने (${data.absent.length})` : `Not formed (${data.absent.length})`]]} />
        <div className="wb-chips"><button type="button" aria-pressed={!group} onClick={() => setGroup("")}>{hi ? "सब" : "All"}</button>
          {data.groups.map((g) => { const n = source.filter((y) => y.group === g.id).length; return n > 0 && <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>{say(g, hi)} {n}</button>; })}</div>
      </div>
      {view === "found" ? (
        <div className="wb-split wb-yogas">
          <ul className="wb-yogalist">{listed.map((y) => (
            <li key={y.id}><button type="button" aria-pressed={y.id === chosen.id} className={`${y.tone}${y.silent ? " silent" : ""}`} onClick={() => show(y.id)}>
              <b>{hi ? y.hi : y.en}</b><span>{makersOf(y).length ? makersOf(y).map((g) => gname(g, hi)).join(", ") : hi ? "सातों ग्रहों का आकार" : "The pattern of the seven"}</span>
              <em>{speaksIn(y) && <Tag k="good">{hi ? "अभी दशा चल रही है" : "Its dasha is running"}</Tag>}{makersOf(y).length > 0 && <Tag k={word(y).k}>{say(word(y), hi)}</Tag>}</em></button></li>
          ))}</ul>
          <div className="wb-stack wb-yogaone" ref={card}>
            <section className={`wb-card wb-yogacard ${chosen.tone}`}>
              <h2>{hi ? chosen.hi : chosen.en}<small>{say(data.groups.find((g) => g.id === chosen.group)!, hi)}</small></h2>
              <p className="result">{hi ? chosen.result_hi : chosen.result_en}</p>
              <p><small>{hi ? "नियम" : "Rule"}</small>{hi ? chosen.rule_hi : chosen.rule_en}</p>
              {chosen.hits.some((h) => h.form) && <p><small>{hi ? "यहाँ कैसे बना" : "How it is formed here"}</small>{[...new Set(chosen.hits.flatMap((h) => (h.form ? [say(h.form, hi)] : [])))].join("; ")}</p>}
              {chosen.popular && <p className="wb-hint">{hi ? "यह योग आज बहुत प्रचलित है, पर पुराने शास्त्रों में इस रूप में नहीं मिलता।" : "Widely used today, but not found in the classical texts in this form."}</p>}
              {makers.length > 0 && <Table head={hi ? ["बनाने वाला", "राशि, भाव", "बल", "क्यों"] : ["Maker", "Sign, house", "Strength", "Why"]} className="wrap" rows={makers.map((g) => { const p = data.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, `${sname(p.sign_index, hi)}, ${p.house}`, <Tag key="t" k={POWER[p.level].k}>{say(POWER[p.level], hi)}</Tag>, p.why.map((w) => say(WHY[w], hi)).join(", ") || "–"] }; })} />}
            </section>
            {makers.length > 0 && <section className="wb-card when"><header><h2>{hi ? "कब फल देगा" : "When it gives results"}</h2></header>
              {next.length ? <Table head={hi ? ["दशा", "कब से", "कब तक"] : ["Dasha", "From", "To"]} on={next.find((t) => t.from <= at)?.from} rows={next.slice(0, 7).map((t) => ({ key: t.from, cells: [<span key="g" className={t.full ? "wb-g" : "ink"}>{lordsText(t, hi)}</span>, fmtDate(t.from, hi), fmtDate(t.to, hi)] }))} />
                : <p className="wb-pad">{all.length ? (hi ? `इसके ग्रहों की आपसी दशाएँ ${fmtDate(all[all.length - 1].to, hi)} तक पूरी हो चुकी हैं।` : `The joint periods of its grahas ended on ${fmtDate(all[all.length - 1].to, hi)}.`) : hi ? "इसके ग्रहों की आपसी दशा इस जीवन-काल में नहीं आती।" : "Its grahas have no joint period in this life span."}</p>}
              <p className="wb-hint in">{makers.length > 1 ? (hi ? "जब महादशा और अंतर्दशा दोनों इसी योग के ग्रहों की हों, तब योग सबसे ज़्यादा बोलता है।" : "The yoga speaks loudest when both the mahadasha and the antardasha belong to its grahas.") : hi ? `${gname(makers[0], hi)} की महादशा में पूरा असर, बाक़ी महादशाओं में उसकी अंतर्दशा में थोड़ा।` : `Full effect in the mahadasha of ${makers[0]}, a little in its antardashas elsewhere.`}</p>
            </section>}
            <ChartCard title={hi ? `${chosen.hi} कुंडली में` : `${chosen.en} in the chart`} client={client} hi={hi} lagna={L} signs={signs} style={style} lit={makers.map((g) => mod12(signs[g] - L) + 1)} label={hi ? "योग के ग्रह" : "The makers of the yoga"} />
          </div>
        </div>
      ) : (
        <>
          <input className="wb-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={hi ? "योग का नाम खोजें" : "Search a yoga"} aria-label={hi ? "योग खोजें" : "Search a yoga"} />
          <div className="wb-card"><Table className="wrap" head={hi ? ["योग", "कब बनता है"] : ["Yoga", "When it is formed"]} rows={missing.map((y) => ({ key: y.id, cells: [<b key="b">{hi ? y.hi : y.en}</b>, hi ? y.rule_hi : y.rule_en] }))} /></div>
        </>
      )}
      <p className="wb-hint">{hi ? "बल: ग्रह की राशि, भाव, अस्त होने और षड्बल से। योग उतना ही बली माना है जितना उसका सबसे कमज़ोर ग्रह। राहु-केतु का षड्बल नहीं होता।" : "Strength: from the graha's sign, house, combustion and Shadbala. A yoga is taken to be as strong as its weakest graha. The nodes have no Shadbala."}</p>
    </section>
  );
}
