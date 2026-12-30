"use client";
import { useState } from "react";
import { birthOf, fmtDate, GRAHAS, mod12, nowAt, type Graha, type JaiminiData } from "./data";
import { Word } from "./Term";
import { jaiminiLines } from "./glance";
import { ChartCard, Csv, Dot, G, Glance, gname, PageHead, sname, StyleSwitch, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";

export const PADA_HI = ["आरूढ़ लग्न", "धन पद", "भ्रातृ पद", "मातृ पद", "मंत्र पद", "रोग पद", "दारा पद", "मृत्यु पद", "भाग्य पद", "राज्य पद", "लाभ पद", "उपपद"];

/** Grahas that rule two signs have two arudhas. */
export const TWICE = new Set<Graha>(["Mars", "Mercury", "Jupiter", "Venus", "Saturn"]);

export default function Jaimini({ client, hi, style, setStyle }: ToolProps) {
  const { data, error } = useTool<JaiminiData>("jaimini", birthOf(client));
  const [n, setN] = useState<"8" | "7">("8");
  const [house, setHouse] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  if (!data) return <Wait error={error} hi={hi} />;
  const L = data.lagna, H = (s: number) => mod12(s - L) + 1, sign = mod12(L + house - 1);
  const at = nowAt(client.tz), chara = data.chara.char_dasha, now = chara.find((p) => p.start_time <= at && at < p.end_time);
  const shown = chara.find((p) => p.start_time === open) ?? now ?? chara[0];
  const short = (l: string) => (l === "AL" ? (hi ? "आल" : "AL") : l === "UL" || l === "A12" ? (hi ? "उप" : "UL") : hi ? `आ${l.slice(1)}` : l);
  const KL = data.karakamsha;
  const list = (g: Graha[]) => g.map((x) => gname(x, hi)).join(", ") || "–";
  return (
    <section>
      <PageHead term="karaka" title={hi ? "जैमिनी" : "Jaimini"} sub={hi ? `आत्मकारक ${gname(data.atmakaraka, hi)}, कारकांश ${sname(KL, hi)}${now ? `, अभी ${sname(now.sign_index, hi)} की चर दशा` : ""}।` : `Atmakaraka ${data.atmakaraka}, karakamsha ${sname(KL, hi)}${now ? `, running Chara dasha ${sname(now.sign_index, hi)}` : ""}.`}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "जैमिनी" : "jaimini"}`} rows={() => [hi ? ["कारक", "ग्रह", "अंश", "राशि", "भाव"] : ["Karaka", "Graha", "Degree", "Sign", "House"], ...data.karakas[n].map((k) => [hi ? k.karaka_hi : k.karaka, gname(k.planet, hi), k.dms, sname(k.sign_index, hi), k.house]), [],
          hi ? ["पद", "राशि", "भाव", "स्वामी"] : ["Pada", "Sign", "House", "Lord used"], ...data.padas.map((p) => [`${p.label}${hi ? ` ${PADA_HI[p.of_house - 1]}` : ""}`, sname(p.sign_index, hi), p.house, gname(p.lord_used, hi)]), [],
          hi ? ["ग्रह का आरूढ़", "किस राशि से", "राशि", "भाव"] : ["Arudha of", "From its sign", "Sign", "House"], ...data.graha_padas.map((p) => [gname(p.graha, hi), sname(p.of, hi), sname(p.sign_index, hi), H(p.sign_index)]), [],
          hi ? ["चर दशा", "अंतर्दशा", "कब से", "कब तक"] : ["Chara dasha", "Antardasha", "From", "To"], ...chara.flatMap((p) => (p.antardashas ?? []).map((a) => [sname(p.sign_index, hi), sname(a.sign_index, hi), a.start_time.slice(0, 10), a.end_time.slice(0, 10)]))]} />
      </PageHead>
      <Glance hi={hi} lines={jaiminiLines(data, at, hi)} />
      <div className="wb-split">
        <section className="wb-card"><header><h2><Word>{hi ? "चर कारक" : "Chara karakas"}</Word></h2><Switch value={n} set={setN} label={hi ? "कितने कारक" : "How many"} options={[["8", hi ? "8 कारक (राहु सहित)" : "8 (with Rahu)"], ["7", hi ? "7 कारक" : "7"]]} /></header>
          <ol className="wb-ladder">{data.karakas[n].map((k) => (
            <li key={k.karaka}><b>{hi ? k.karaka_hi : k.karaka}</b><G g={k.planet} hi={hi} /><div className="wb-track"><i style={{ width: `${(k.score / 30) * 100}%` }} /></div><span>{k.dms}</span>
              <small>{sname(k.sign_index, hi)}, {hi ? `भाव ${k.house}` : `house ${k.house}`}{k.degree_gap_to_next !== null && k.degree_gap_to_next < 0.5 && <Tag k="mid">{hi ? "अगले से आधे अंश से कम दूर" : "under half a degree from the next"}</Tag>}</small></li>
          ))}</ol>
          <p className="wb-hint in">{hi ? "अंश जितने ज़्यादा, कारक उतना ऊपर। राहु के अंश 30 में से घटाकर गिने हैं।" : "The higher the degree, the higher the karaka. Rahu's degrees are counted from the end of the sign."}</p>
        </section>
        <ChartCard title={hi ? `कारकांश: नवांश, ${sname(KL, hi)} से` : `Karakamsha: navamsha from ${sname(KL, hi)}`} client={client} hi={hi} lagna={KL} signs={data.navamsa} style={style} label={hi ? "कारकांश कुंडली" : "Karakamsha chart"}>
          <p className="wb-hint in">{hi ? `पहले भाव में आत्मकारक ${gname(data.atmakaraka, hi)} है। नवांश लग्न ${sname(data.navamsa_lagna, hi)} है।` : `The Atmakaraka ${data.atmakaraka} is in the first house. The navamsha lagna is ${sname(data.navamsa_lagna, hi)}.`}</p>
        </ChartCard>
      </div>
      <h2 className="wb-sub">{hi ? "आरूढ़ पद, राशि दृष्टि और अर्गला" : "Arudha padas, rasi drishti and argala"}</h2>
      <div className="wb-split">
        <ChartCard title={hi ? "लग्न कुंडली में पद" : "Padas in the birth chart"} client={client} hi={hi} lagna={L} signs={data.signs} style={style} tapHouses pick={{ house }} onPick={(p) => p && setHouse("house" in p ? p.house : H(data.signs[p.graha]))} marks={data.padas.map((p) => ({ sign: p.sign_index, text: short(p.label) }))} lit={data.drishti[sign].map(H)} label={hi ? "आरूढ़ पद" : "Arudha padas"}>
          <p className="wb-hint in">{hi ? `किसी भाव को दबाएँ। हल्के रंग के भाव ${sname(sign, hi)} की राशि दृष्टि में हैं।` : `Press a house. The lit houses are in the rasi drishti of ${sname(sign, hi)}.`}</p>
        </ChartCard>
        <div className="wb-stack">
          <section className="wb-card"><header><h2>{hi ? `भाव ${house} (${sname(sign, hi)}) की अर्गला` : `Argala on house ${house} (${sname(sign, hi)})`}</h2></header>
            <Table head={hi ? ["कहाँ से", "अर्गला देते हैं", "रोकते हैं", "नतीजा"] : ["From", "Give argala", "Oppose", "Result"]} rows={data.argala[sign].map((a) => ({ key: String(a.from), cells: [hi ? `${a.from}वाँ` : `${a.from}th`, list(a.by), a.stopped_by.length ? `${list(a.stopped_by)} (${a.against}${hi ? "वें से" : "th"})` : "–", !a.by.length ? "–" : a.by.length > a.stopped_by.length ? <Tag k="good">{hi ? "अर्गला है" : "Stands"}</Tag> : <Tag k="mid">{hi ? "रुकी हुई" : "Checked"}</Tag>] }))} />
            <p className="wb-hint in">{hi ? `राशि दृष्टि: ${data.drishti[sign].map((s) => sname(s, hi)).join(", ")}; वहाँ बैठे ग्रह: ${list(GRAHAS.filter((g) => data.drishti[sign].includes(data.signs[g])))}` : `Rasi drishti: ${data.drishti[sign].map((s) => sname(s, hi)).join(", ")}; grahas there: ${list(GRAHAS.filter((g) => data.drishti[sign].includes(data.signs[g])))}`}</p>
          </section>
          <section className="wb-card"><header><h2><Word>{hi ? "बारह पद" : "The twelve padas"}</Word></h2></header>
            <div className="wb-padas">{data.padas.map((p) => <button key={p.label} type="button" className={p.house === house ? "on" : ""} onClick={() => setHouse(p.house)}><b>{hi ? PADA_HI[p.of_house - 1] : p.label}</b><span>{hi && `${short(p.label)}, `}{sname(p.sign_index, hi)}, {hi ? `भाव ${p.house}` : `house ${p.house}`}</span></button>)}</div>
          </section>
          <section className="wb-card"><header><h2><Word>{hi ? "ग्रहों के आरूढ़" : "Arudhas of the grahas"}</Word></h2></header>
            <div className="wb-padas">{data.graha_padas.map((p) => <button key={`${p.graha}${p.of}`} type="button" className={H(p.sign_index) === house ? "on" : ""} onClick={() => setHouse(H(p.sign_index))}><b><Dot g={p.graha} />{gname(p.graha, hi)}</b><span>{TWICE.has(p.graha) && (hi ? `${sname(p.of, hi)} से: ` : `from ${sname(p.of, hi)}: `)}{sname(p.sign_index, hi)}, {hi ? `भाव ${H(p.sign_index)}` : `house ${H(p.sign_index)}`}</span></button>)}</div>
          </section>
        </div>
      </div>
      <h2 className="wb-sub"><Word>{hi ? "चर दशा" : "Chara dasha"}</Word></h2>
      <div className="wb-split">
        <section className="wb-card"><Table head={hi ? ["राशि", "साल", "कब से", "कब तक"] : ["Sign", "Years", "From", "To"]} on={shown.start_time} press={setOpen} rows={chara.slice(0, 12).map((p) => ({ key: p.start_time, cells: [<>{sname(p.sign_index, hi)}{p === now && <> <Tag k="good">{hi ? "अभी" : "Now"}</Tag></>}</>, p.years, fmtDate(p.start_time, hi), fmtDate(p.end_time, hi)] }))} /></section>
        <section className="wb-card"><header><h2>{hi ? `${sname(shown.sign_index, hi)} की अंतर्दशाएँ` : `Antardashas of ${sname(shown.sign_index, hi)}`}</h2></header>
          <Table head={hi ? ["राशि", "कब से", "कब तक", "वहाँ बैठे ग्रह"] : ["Sign", "From", "To", "Grahas there"]} on={shown.antardashas?.find((a) => a.start_time <= at && at < a.end_time)?.start_time} rows={(shown.antardashas ?? []).map((a) => ({ key: a.start_time, cells: [sname(a.sign_index, hi), fmtDate(a.start_time, hi), fmtDate(a.end_time, hi), <span key="g">{GRAHAS.filter((g) => data.signs[g] === a.sign_index).map((g) => <span key={g} className="wb-g in"><Dot g={g} />{gname(g, hi)}</span>)}</span>] }))} />
        </section>
      </div>
      <p className="wb-hint">{hi ? "दूसरा चक्र (अगली बारह दशाएँ) एक्सेल फ़ाइल में है।" : "The second cycle (the next twelve periods) is in the Excel file."}</p>
    </section>
  );
}
