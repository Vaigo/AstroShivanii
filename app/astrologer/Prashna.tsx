"use client";
/** The chart of a question: who asks, what about, and the steps from the chart to the answer. */
import { useState } from "react";
import type { Place } from "@/components/PlaceSearch";
import { fmtTime, GRAHAS, type Graha, type PrashnaData, type PrashnaLink, type PrashnaStep, type Two } from "./data";
import { City, nowIn, useHere } from "./Strips";
import { Word } from "./Term";
import { ChartCard, Csv, Dot, Failed, G, gname, names, PageHead, say, sname, StyleSwitch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { NAKSHATRA } from "./words";

type Tone = "good" | "mid" | "bad";
const TOPIC: Record<string, Two> = {
  marriage: { hi: "विवाह", en: "Marriage" }, children: { hi: "संतान", en: "Children" }, job: { hi: "नौकरी, काम", en: "Job, work" }, gain: { hi: "धन लाभ", en: "Gain" },
  money_back: { hi: "रुका पैसा", en: "Money owed" }, property: { hi: "घर, ज़मीन", en: "Home, land" }, journey: { hi: "यात्रा", en: "Journey" }, exam: { hi: "परीक्षा", en: "Exam" },
  illness: { hi: "रोग", en: "Illness" }, court: { hi: "मुक़दमा", en: "Court case" }, lost: { hi: "खोई वस्तु", en: "Lost thing" }, traveller: { hi: "बाहर गया व्यक्ति", en: "Someone away" },
};
const ANSWER: Record<string, Two & { k: Tone }> = {
  yes: { hi: "बात बनने का योग है", en: "It is likely to happen", k: "good" }, effort: { hi: "मेहनत या देर से बनेगी", en: "With effort, or later", k: "mid" },
  helper: { hi: "किसी तीसरे की मदद से बनेगी", en: "Through someone else's help", k: "mid" }, blocked: { hi: "बनते-बनते रुकावट", en: "Something cuts it off", k: "bad" },
  passed: { hi: "मौक़ा निकल चुका है", en: "The chance has passed", k: "bad" }, no: { hi: "अभी योग नहीं दिखता", en: "No sign of it now", k: "bad" },
  mixed: { hi: "मिले-जुले संकेत", en: "The signs are mixed", k: "mid" }, open: { hi: "कुंडली साफ़ जवाब नहीं देती", en: "The chart gives no clear answer", k: "mid" }, even: { hi: "दोनों पक्ष बराबर", en: "Both sides are equal", k: "mid" },
  "illness-for": { hi: "आराम के संकेत", en: "Signs of relief", k: "good" }, "illness-against": { hi: "इलाज में समय और ध्यान लगेगा", en: "Treatment needs time and care", k: "bad" },
  "court-for": { hi: "पूछने वाले का पक्ष भारी", en: "The side of the person asking is stronger", k: "good" }, "court-against": { hi: "सामने वाले का पक्ष भारी", en: "The other side is stronger", k: "bad" },
  "lost-for": { hi: "मिलने के संकेत", en: "Signs of finding it", k: "good" }, "lost-against": { hi: "मिलना कठिन", en: "Hard to find", k: "bad" },
  "traveller-for": { hi: "लौटने के संकेत", en: "Signs of return", k: "good" }, "traveller-against": { hi: "लौटने में देर", en: "The return is delayed", k: "bad" },
};
const answerOf = (d: PrashnaData) => ANSWER[d.answer] ?? ANSWER[`${d.topic}-${d.answer}`] ?? ANSWER.open;

const LOOK: Record<string, Two> = { together: { hi: "साथ बैठे", en: "Together" }, friend: { hi: "मित्र दृष्टि", en: "Friendly look" }, enemy: { hi: "शत्रु दृष्टि", en: "Hostile look" } };
const LINK: Record<PrashnaLink["kind"], Two & { k: Tone | "" }> = {
  ithasala: { hi: "इत्थशाल", en: "Ithasala", k: "good" }, coming: { hi: "बनने वाला इत्थशाल", en: "Ithasala soon", k: "good" }, ishrafa: { hi: "इशराफ़", en: "Ishrafa", k: "bad" }, far: { hi: "दूर हैं", en: "Too far apart", k: "" }, none: { hi: "दृष्टि नहीं", en: "No look", k: "" },
};
const STATE: Record<string, Two & { k: Tone }> = {
  exalted: { hi: "उच्च", en: "Exalted", k: "good" }, own: { hi: "स्वराशि", en: "Own sign", k: "good" }, corner: { hi: "केंद्र", en: "Kendra", k: "good" }, trine: { hi: "त्रिकोण", en: "Trikona", k: "good" },
  debilitated: { hi: "नीच", en: "Debilitated", k: "bad" }, combust: { hi: "अस्त", en: "Combust", k: "bad" }, retrograde: { hi: "वक्री", en: "Retrograde", k: "bad" }, hard_house: { hi: "त्रिक भाव", en: "6, 8 or 12", k: "bad" },
};
const POINT: Record<string, Two> = {
  tri: { hi: "त्रिस्फुट", en: "Trisphuta" }, chatu: { hi: "चतुःस्फुट", en: "Chatusphuta" }, pancha: { hi: "पंचस्फुट", en: "Panchasphuta" }, prana: { hi: "प्राणस्फुट", en: "Pranasphuta" }, deha: { hi: "देहस्फुट", en: "Dehasphuta" }, mrityu: { hi: "मृत्युस्फुट", en: "Mrityusphuta" },
};
/** The signs of the four subjects that are read by signs of their own. */
const SIGN: Record<string, Two> = {
  doctor_good: { hi: "लग्न में शुभ ग्रह: डॉक्टर ठीक मिलेगा", en: "A benefic in the lagna: the right doctor" }, doctor_hard: { hi: "लग्न में पाप ग्रह: दूसरी राय लेना अच्छा", en: "A malefic in the lagna: a second opinion helps" },
  medicine_good: { hi: "चौथे भाव में शुभ ग्रह: दवा असर करेगी", en: "A benefic in the 4th: the medicine works" }, medicine_hard: { hi: "चौथे भाव में पाप ग्रह: दवा का असर देर से", en: "A malefic in the 4th: the medicine is slow to work" },
  patient_good: { hi: "दसवें भाव में शुभ ग्रह: रोगी साथ देगा", en: "A benefic in the 10th: the patient helps the cure" }, patient_hard: { hi: "दसवें भाव में पाप ग्रह: रोगी से परहेज़ नहीं हो पाता", en: "A malefic in the 10th: the patient finds the diet hard" },
  me_strong: { hi: "लग्नेश बली है", en: "The lagna lord is strong" }, me_weak: { hi: "लग्नेश कमज़ोर है", en: "The lagna lord is weak" }, both_joined: { hi: "लग्नेश और दशमेश का इत्थशाल", en: "The lagna lord and the 10th lord are in ithasala" }, long: { hi: "चंद्र और षष्ठेश का इत्थशाल: ठीक होने में समय", en: "The Moon and the 6th lord are in ithasala: it takes time" },
  settle: { hi: "दोनों पक्षों के स्वामी मित्र दृष्टि से मिल रहे हैं: समझौता हो सकता है", en: "The two lords meet with a friendly look: a settlement is possible" }, fight: { hi: "दोनों पक्षों के स्वामी शत्रु दृष्टि से मिल रहे हैं: बात बढ़ेगी", en: "The two lords meet with a hostile look: the fight goes on" },
  other_in_mine: { hi: "सामने वाले का स्वामी लग्न में है: वह ख़ुद झुककर आएगा", en: "The other side's lord is in the lagna: they come to you" }, me_in_other: { hi: "लग्नेश सातवें भाव में है: पूछने वाला सामने वाले के दबाव में", en: "The lagna lord is in the 7th: the person asking is under the other side's pressure" },
  owner_reaches: { hi: "लग्नेश सातवें में होकर सप्तमेश से मिल रहा है: मालिक चीज़ तक पहुँचेगा", en: "The lagna lord in the 7th goes to its lord: the owner reaches the thing" }, thing_returns: { hi: "लग्नेश और चतुर्थेश का इत्थशाल: चीज़ लौटेगी", en: "The lagna lord and the 4th lord are in ithasala: the thing returns" },
  police: { hi: "लग्नेश और दशमेश का इत्थशाल: शिकायत करने से काम बनेगा", en: "The lagna lord and the 10th lord are in ithasala: a complaint to the authorities helps" }, moon_seen: { hi: "चंद्र लग्न या दशम में शुभ ग्रह से जुड़ा है", en: "The Moon in the lagna or the 10th is joined to a benefic" },
  taker_in_lagna: { hi: "सप्तमेश लग्न में है: लेने वाला ख़ुद लौटा सकता है", en: "The 7th lord is in the lagna: the one who has it may bring it back" }, sun_moon: { hi: "सूर्य लग्न में और चंद्र सातवें में", en: "The Sun in the lagna and the Moon in the 7th" }, purse_gone: { hi: "धनेश सातवें या आठवें में है", en: "The 2nd lord is in the 7th or 8th" },
  on_the_way: { hi: "लग्नेश 3 या 9 में है और लग्न के ग्रह से मिल रहा है: रास्ते में है", en: "The lagna lord in the 3rd or 9th goes to a graha in the lagna: on the way" }, moon_comes: { hi: "चंद्र और लग्नेश का इत्थशाल: लौटने का मन है", en: "The Moon and the lagna lord are in ithasala: the wish to return" },
  soon: { hi: "गुरु या शुक्र 2 या 3 में: जल्दी लौटने का संकेत", en: "Jupiter or Venus in the 2nd or 3rd: an early return" }, moving_lagna: { hi: "चर लग्न: चलना शुरू हो चुका या होने वाला है", en: "A movable lagna: the journey has begun or soon will" }, fixed_lagna: { hi: "स्थिर लग्न: अभी वहीं रुका है", en: "A fixed lagna: still staying there" },
};
const ROLE: Record<string, Two> = { doctor: { hi: "डॉक्टर", en: "Doctor" }, medicine: { hi: "दवा", en: "Medicine" }, illness: { hi: "रोग", en: "Illness" }, patient: { hi: "रोगी", en: "Patient" } };
const DIRECTION: Two[] = [{ hi: "पूर्व", en: "East" }, { hi: "दक्षिण", en: "South" }, { hi: "पश्चिम", en: "West" }, { hi: "उत्तर", en: "North" }];
const SPOT: Record<string, Two> = { door: { hi: "दरवाज़े के पास", en: "Near the door" }, inside: { hi: "घर के भीतर", en: "Inside the house" }, outside: { hi: "घर के बाहर या पिछले हिस्से में", en: "Outside or at the back" } };
const ORD: Two[] = ["पहले 1st", "दूसरे 2nd", "तीसरे 3rd", "चौथे 4th", "पाँचवें 5th", "छठे 6th", "सातवें 7th", "आठवें 8th", "नवें 9th", "दसवें 10th", "ग्यारहवें 11th", "बारहवें 12th"].map((x) => { const [h, e] = x.split(" "); return { hi: h, en: e }; });

/** One step of the reading as a sentence. */
function told(s: PrashnaStep, d: PrashnaData, hi: boolean): string {
  const [a, b] = s.planets.map((g) => gname(g, hi)), all = names(s.planets, hi), house = say(ORD[d.house! - 1], hi), are = s.planets.length > 1;
  const T: Record<string, Two> = {
    same_lord: { hi: `लग्न और कार्य भाव, दोनों का स्वामी ${a} है। बात पूछने वाले के अपने हाथ में है।`, en: `${a} rules both the lagna and the house of the matter. It is in the person's own hands.` },
    poorna: { hi: `पूर्ण इत्थशाल: ${a} और ${b} में एक अंश से भी कम का अंतर है।`, en: `Full ithasala: ${a} and ${b} are less than a degree apart.` },
    ithasala: { hi: `इत्थशाल: ${a} और ${b} एक-दूसरे की ओर बढ़ रहे हैं।`, en: `Ithasala: ${a} and ${b} are moving towards each other.` },
    coming: { hi: `${a} और ${b} का इत्थशाल बनने ही वाला है, ज़रा सी दूरी बाक़ी है।`, en: `The ithasala of ${a} and ${b} is about to begin; a little distance is left.` },
    enemy_look: { hi: "दोनों एक-दूसरे को शत्रु दृष्टि से देखते हैं, इसलिए खींचतान के बाद बात बनेगी।", en: "They look at each other as enemies, so it comes after a struggle." },
    turns_back: { hi: "मिलने से पहले ही एक ग्रह पलट जाता है। बात हाथ आते-आते छूट सकती है।", en: "One of them turns back before they meet. It may slip away at the last moment." },
    manau: { hi: `मणऊ: ${all} बीच में आकर योग काट रहा है।`, en: `Manau: ${all} comes in between and cuts the yoga.` },
    kamboola: { hi: "कंबूल: चंद्र भी इस योग में जुड़ रहा है, इससे बल मिलता है।", en: "Kamboola: the Moon joins the yoga too and gives it strength." },
    khallasara: { hi: "ख़ल्लासर: चंद्र इस योग को सहारा नहीं दे रहा।", en: "Khallasara: the Moon gives the yoga no support." },
    radda: { hi: `रद्द: ${all} अस्त, नीच या वक्री ${are ? "हैं" : "है"}, इससे फल घटता है।`, en: `Radda: ${all} ${are ? "are" : "is"} combust, debilitated or retrograde, which lowers the result.` },
    nakta: { hi: `नक्त: दोनों के बीच दृष्टि नहीं है, पर ${a} एक से निकलकर दूसरे तक जा रहा है। कोई तीसरा व्यक्ति काम बनवाएगा।`, en: `Nakta: the two do not see each other, but ${a} goes from one to the other. A third person brings it about.` },
    yamaya: { hi: `यमया: दोनों के बीच दृष्टि नहीं है, पर दोनों ${a} से मिल रहे हैं। किसी बड़े या अनुभवी व्यक्ति से काम बनेगा।`, en: `Yamaya: the two do not see each other, but both are going to ${a}. An elder or an experienced person brings it about.` },
    moon_only: { hi: `सिर्फ़ चंद्र कार्येश ${b} की ओर बढ़ रहा है। आस है, सहारा हल्का है।`, en: `Only the Moon is moving to ${b}, the lord of the matter. There is hope, with light support.` },
    ishrafa: { hi: `इशराफ़: ${a} और ${b} मिलकर अब अलग हो रहे हैं।`, en: `Ishrafa: ${a} and ${b} have met and are now moving apart.` },
    no_link: { hi: `लग्नेश ${a} और कार्येश ${b} के बीच इस समय कोई योग नहीं बनता।`, en: `There is no yoga now between the lagna lord ${a} and ${b}, the lord of the matter.` },
    weak: { hi: `${all} अस्त, नीच या वक्री ${are ? "हैं" : "है"}।`, en: `${all} ${are ? "are" : "is"} combust, debilitated or retrograde.` },
    exchange: { hi: `लग्नेश ${a} और कार्येश ${b} एक-दूसरे के भाव में बैठे हैं।`, en: `The lagna lord ${a} and ${b}, the lord of the matter, sit in each other's houses.` },
    me_there: { hi: `लग्नेश ${a} ${house} भाव में बैठा है: पूछने वाला ख़ुद उस ओर बढ़ रहा है।`, en: `The lagna lord ${a} sits in the ${house}: the person is going after it.` },
    it_here: { hi: `कार्येश ${a} लग्न में बैठा है: बात ख़ुद चलकर आ रही है।`, en: `${a}, the lord of the matter, sits in the lagna: it comes by itself.` },
    moon_there: { hi: `चंद्र ${house} भाव में बैठा है: मन इसी में लगा है।`, en: `The Moon sits in the ${house}: the mind is set on it.` },
    ikkabal: { hi: "इक्कबाल: सातों ग्रह केंद्र और पणफर भावों में हैं। समय साथ दे रहा है।", en: "Ikkabal: all seven grahas are in kendras and panapharas. The time is helpful." },
    induvara: { hi: "इंदुवार: सातों ग्रह 3, 6, 9 और 12 में हैं। समय साथ नहीं दे रहा।", en: "Induvara: all seven grahas are in 3, 6, 9 and 12. The time does not help." },
  };
  return say(T[s.id], hi);
}

export default function Prashna({ client, hi, style, setStyle }: ToolProps) {
  const [topic, setTopic] = useState("marriage");
  const [place, setPlace] = useHere();
  const [at, setAt] = useState(() => nowIn(place.tzName));
  const [text, setText] = useState("");
  const wrong = !!text && !(+text >= 1 && +text <= 108);
  const { data: d, error, busy } = useTool<PrashnaData>("prashna", { dob: at.slice(0, 10), tob: at.slice(11), lat: place.lat, lon: place.lon, timezone: place.tzName, topic, ...(text && !wrong ? { number: +text } : {}) });
  const move = (p: Place) => { setPlace(p); setAt(nowIn(p.tzName)); };
  const old = !d || d.topic !== topic;
  return (
    <section className={busy && !old ? "wb-busy" : ""}>
      <PageHead title={hi ? "प्रश्न कुंडली" : "Prashna"} sub={hi ? "जिस घड़ी सवाल पूछा गया, उसी घड़ी की कुंडली, ताजिक नियमों से।" : "The chart of the moment the question is asked, read by the Tajika rules."}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        {!old && <Csv hi={hi} name={`${hi ? "प्रश्न" : "Prashna"} ${say(TOPIC[topic], hi)} ${at.replace("T", " ").replace(":", ".")}`} rows={() => sheet(d, hi)} />}
      </PageHead>
      <div className="wb-chips wb-ask" role="group" aria-label={hi ? "सवाल का विषय" : "What the question is about"}>{Object.entries(TOPIC).map(([id, t]) => <button key={id} type="button" aria-pressed={id === topic} onClick={() => setTopic(id)}>{say(t, hi)}</button>)}</div>
      <div className="wb-numrow">
        <div className="wb-clock">
          <City place={place} set={move} hi={hi} />
          <input type="datetime-local" value={at} min="1800-01-02T00:00" max="2396-12-31T23:59" onChange={(e) => e.target.value.length === 16 && setAt(e.target.value)} aria-label={hi ? "सवाल का समय" : "The moment of the question"} />
          <button type="button" className="wb-get" onClick={() => setAt(nowIn(place.tzName))}>{hi ? "अभी का समय लें" : "Take this moment"}</button>
        </div>
        <label className="small">{hi ? "अंक 1 से 108, चाहें तो" : "Number 1 to 108, if you like"}<input inputMode="numeric" value={text} maxLength={3} onChange={(e) => setText(e.target.value.replace(/\D/g, ""))} aria-invalid={wrong} /></label>
      </div>
      {wrong && <p className="wb-err big" role="alert">{hi ? "अंक 1 से 108 के बीच लिखें।" : "Write a number from 1 to 108."}</p>}
      {error && !old && <Failed error={error} hi={hi} />}
      {old ? <Wait error={error} hi={hi} /> : <Answer {...{ d, client, hi, style }} at={at} />}
    </section>
  );
}

function Answer({ d, client, hi, style, at }: { d: PrashnaData; client: ToolProps["client"]; hi: boolean; style: ToolProps["style"]; at: string }) {
  const a = answerOf(d), P = d.planets, who = (g: Graha) => `${sname(P[g].sign_index, hi)}, ${hi ? `भाव ${P[g].house}` : `house ${P[g].house}`}`;
  const lit = d.house ? [1, d.house] : d.topic === "illness" ? [1, 4, 7, 10] : d.topic === "lost" ? [1, 4, 7] : d.topic === "court" ? [1, 7] : [1];
  const states = (s: { good: string[]; bad: string[] }) => [...s.good, ...s.bad].map((k) => <Tag key={k} k={STATE[k].k}>{say(STATE[k], hi)}</Tag>);
  const three = d.me && d.it ? [[hi ? "पूछने वाला, लग्नेश" : "The person, lagna lord", d.me], [hi ? `काम, भाव ${d.house} का स्वामी` : `The matter, lord of ${d.house}`, d.it], [hi ? "मन, चंद्र" : "The mind, Moon", "Moon"]] as Array<[string, Graha]> : [];
  return (
    <>
      <div className={`wb-verdict ${a.k}`}><small>{say(TOPIC[d.topic], hi)}, {fmtTime(at, hi)}{d.number ? (hi ? `, अंक ${d.number}` : `, number ${d.number}`) : ""}</small><b>{say(a, hi)}</b>
        <span>{d.topic === "illness" ? (hi ? "यह सिर्फ़ कुंडली का संकेत है। जाँच और इलाज का फ़ैसला डॉक्टर से ही लें।" : "This is only what the chart hints. Tests and treatment are the doctor's decision.") : hi ? "यह शास्त्र के नियमों का संकेत है। वजह नीचे पढ़ें, आख़िरी राय आपकी।" : "This is what the classical rules point to. The reasons are below; the final word is yours."}</span></div>
      {three.length > 0 && <div className="wb-trio">{three.map(([t, g]) => <div key={t} className="wb-card"><small>{t}</small><b><Dot g={g} />{gname(g, hi)}</b><span>{who(g)} {states(P[g])}</span></div>)}</div>}
      <div className="wb-split">
        <ChartCard title={hi ? "प्रश्न की कुंडली" : "The chart of the question"} client={{ ...client, name: say(TOPIC[d.topic], hi), dob: at.slice(0, 10), tob: at.slice(11), place: "" }} hi={hi} lagna={d.lagna.sign_index} signs={Object.fromEntries(GRAHAS.map((g) => [g, P[g].sign_index])) as Record<Graha, number>}
          degrees={{ Lagna: d.lagna.degrees, ...Object.fromEntries(GRAHAS.map((g) => [g, P[g].degrees])) }} retro={Object.fromEntries(GRAHAS.map((g) => [g, P[g].retrograde]))} style={style} lit={lit} label={hi ? "प्रश्न की कुंडली" : "The chart of the question"}>
          <p className="wb-hint in">{hi ? "रंगे हुए भाव इस सवाल के हैं।" : "The coloured houses belong to this question."}</p></ChartCard>
        <div className="wb-stack">
          <section className="wb-card"><header><h2>{hi ? "जवाब की वजह" : "Why this answer"}</h2></header>
            <ul className="wb-why">{(d.steps ?? []).map((s) => <li key={s.id} className={s.tone === "mixed" ? "mid" : s.tone}>{told(s, d, hi)}</li>)}
              {(d.signs ?? []).map((s) => <li key={s.id} className={s.tone}>{say(SIGN[s.id], hi)}</li>)}
              {d.signs && !d.signs.length && <li className="mid">{hi ? "इस विषय का कोई तय संकेत इस कुंडली में नहीं बना।" : "None of the set signs of this subject is met in this chart."}</li>}</ul></section>
          {d.roles && <section className="wb-card"><header><h2>{hi ? "कौन सा भाव किसका" : "Which house is whose"}</h2></header><Table head={hi ? ["", "भाव", "स्वामी", "बैठे ग्रह"] : ["", "House", "Lord", "Grahas in it"]} rows={d.roles.map((r) => ({ key: r.id, cells: [say(ROLE[r.id], hi), r.house, <G key="g" g={r.lord} hi={hi} />, names(r.planets, hi) || "–"] }))} /></section>}
          {d.sides && <section className="wb-card"><header><h2>{hi ? "दोनों पक्षों का बल" : "The strength of both sides"}</h2></header><Table className="wrap" head={hi ? ["पक्ष", "स्वामी", "भाव", "स्थिति"] : ["Side", "Lord", "House", "Standing"]} rows={d.sides.map((s) => ({ key: s.id, cells: [s.id === "me" ? (hi ? "पूछने वाला" : "Person asking") : hi ? "सामने वाला" : "Other side", <G key="g" g={s.lord} hi={hi} />, s.house, states(s)] }))} /></section>}
          {d.place && <section className="wb-card"><header><h2>{hi ? "कहाँ ढूँढें" : "Where to look"}</h2></header><Table head={["", ""]} className="nohead wrap" rows={[
            { key: "d", cells: [hi ? "दिशा" : "Direction", <><b key="b">{say(DIRECTION[d.direction!], hi)}</b> <span key="s">{d.direction_by === "moon" ? (hi ? "केंद्र के चंद्र से" : "from the Moon in a kendra") : hi ? "लग्न राशि से" : "from the lagna sign"}</span></>] },
            { key: "p", cells: [hi ? "जगह" : "Place", <><b key="b">{say(SPOT[d.place], hi)}</b> <span key="s">{hi ? "लग्न के द्रेष्काण से" : "from the lagna's drekkana"}</span></>] },
            { key: "o", cells: [hi ? "किसके पास" : "With whom", <b key="b">{d.own_people ? (hi ? "घर या पहचान के लोगों में" : "Among family or people you know") : hi ? "बाहर के किसी व्यक्ति के पास हो सकती है" : "Possibly with an outsider"}</b>] }]} /></section>}
          <section className="wb-card"><header><h2>{hi ? "चंद्र: क्या बीता, क्या आएगा" : "The Moon: what is over, what comes"}</h2></header>
            <Table head={hi ? ["किससे मिला", "कैसे", "कब"] : ["Meets", "How", "When"]} on="now" rows={[
              ...d.moon.past.map((m) => ({ key: m.at, cells: [<G key="g" g={m.planet} hi={hi} />, say(LOOK[m.look], hi), fmtTime(m.at, hi)] })),
              { key: "now", cells: [<b key="b">{hi ? "सवाल की घड़ी" : "The question"}</b>, "", fmtTime(at, hi)] },
              ...d.moon.next.map((m) => ({ key: m.at, cells: [<G key="g" g={m.planet} hi={hi} />, say(LOOK[m.look], hi), fmtTime(m.at, hi)] })),
              { key: "end", cells: [hi ? "राशि बदलेगा" : "Changes sign", "", fmtTime(d.moon.leaves, hi)] }]} />
            {!d.moon.next.length && <p className="wb-hint in">{hi ? "राशि बदलने तक चंद्र किसी ग्रह से नहीं मिलता: आगे की गति धीमी मानी जाती है।" : "The Moon meets no graha before it changes sign: things move slowly from here."}</p>}</section>
        </div>
      </div>
      {d.links && d.links.length > 0 && <section className="wb-card wb-gap"><header><h2><Word>{hi ? "किसका किससे योग" : "Who is joined to whom"}</Word></h2></header>
        <Table head={hi ? ["ग्रह", "दृष्टि", "अंशों का अंतर", "सीमा", "योग", "कब पूरा"] : ["Grahas", "Look", "Degrees apart", "Limit", "Yoga", "Exact"]} rows={d.links.map((l) => ({ key: l.planets.join(), cells: [<span key="g" className="ink"><G g={l.planets[0]} hi={hi} />, <G g={l.planets[1]} hi={hi} /></span>, l.look ? say(LOOK[l.look], hi) : "–", l.look ? `${l.gap.toFixed(1)}°` : "–", `${l.orb}°`, <Tag key="t" k={LINK[l.kind].k}>{say(LINK[l.kind], hi)}</Tag>, l.exact ? fmtTime(l.exact, hi) : "–"] }))} />
        <p className="wb-hint in">{hi ? "‘कब पूरा’ वह घड़ी है जब दोनों के अंश बराबर होते हैं। अंशों को दिन या महीने में बदलने पर ग्रंथ एकमत नहीं हैं, इसलिए वह अनुमान यहाँ नहीं दिया।" : "“Exact” is the moment the two have the same degrees. The books do not agree on turning degrees into days or months, so no such guess is given here."}</p></section>}
      <div className="wb-split even wb-gap">
        <section className="wb-card"><header><h2>{hi ? "ग्रहों की स्थिति" : "How the grahas stand"}</h2></header><Table className="wrap" head={hi ? ["ग्रह", "राशि और अंश", "भाव", ""] : ["Graha", "Sign and degree", "House", ""]} rows={GRAHAS.map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, <>{sname(P[g].sign_index, hi)} <span>{P[g].dms}</span></>, P[g].house, states(P[g])] }))} /></section>
        <div className="wb-stack">
          {d.around && <section className="wb-card"><header><h2>{hi ? "लग्न और कार्य भाव पर असर" : "Who acts on the lagna and on the matter"}</h2></header><Table className="wrap nohead" head={["", ""]} rows={(["lagna", "matter"] as const).map((k) => ({ key: k, cells: [<span key="n" className="ink">{k === "lagna" ? (hi ? "लग्न पर" : "On the lagna") : hi ? `भाव ${d.house} पर` : `On house ${d.house}`}</span>, d.around![k].length ? d.around![k].map((x) => <Tag key={x.planet} k={x.tone}>{gname(x.planet, hi)}{x.lord ? (hi ? " (स्वामी)" : " (lord)") : ""}, {say(LOOK[x.look], hi).toLowerCase()}</Tag>) : "–"] }))} /></section>}
          <details className="wb-card wb-more"><summary>{hi ? "त्रिस्फुट और बाक़ी स्फुट" : "Trisphuta and the other points"}</summary>
            <Table head={hi ? ["स्फुट", "राशि और अंश", "नक्षत्र"] : ["Point", "Sign and degree", "Nakshatra"]} rows={[...Object.entries(d.sphutas).map(([k, p]) => ({ k, p, n: POINT[k] })), { k: "g", p: d.gulika, n: { hi: "गुलिक", en: "Gulika" } }].map(({ k, p, n }) => ({ key: k, cells: [say(n, hi), <>{sname(p.sign_index, hi)} <span>{p.dms}</span></>, `${say(NAKSHATRA[Math.floor(p.longitude / (360 / 27))], hi)} ${p.nakshatra.pada}`] }))} />
            <p className="wb-hint in">{hi ? "प्रश्न मार्ग के ये बिंदु सिर्फ़ स्थान के रूप में दिए हैं, इनसे कोई फल यहाँ नहीं कहा गया।" : "These points of Prashna Marga are given as positions only; no result is read from them here."}</p></details>
        </div>
      </div>
    </>
  );
}

function sheet(d: PrashnaData, hi: boolean) {
  const why = [...(d.steps ?? []).map((s) => told(s, d, hi)), ...(d.signs ?? []).map((s) => say(SIGN[s.id], hi))];
  return [
    [hi ? "विषय" : "Subject", say(TOPIC[d.topic], hi)], [hi ? "जवाब" : "Answer", say(answerOf(d), hi)], ...why.map((w, i) => [i ? "" : hi ? "वजह" : "Why", w]), [],
    hi ? ["ग्रह", "राशि", "अंश", "भाव", "स्थिति"] : ["Graha", "Sign", "Degree", "House", "Standing"], [hi ? "लग्न" : "Lagna", sname(d.lagna.sign_index, hi), d.lagna.dms, 1],
    ...GRAHAS.map((g) => { const p = d.planets[g]; return [gname(g, hi), sname(p.sign_index, hi), p.dms, p.house, [...p.good, ...p.bad].map((k) => say(STATE[k], hi)).join(", ")]; }), [],
    ...(d.links?.length ? [hi ? ["ग्रह", "दृष्टि", "अंतर", "योग", "कब पूरा"] : ["Grahas", "Look", "Apart", "Yoga", "Exact"], ...d.links.map((l) => [names(l.planets, hi), l.look ? say(LOOK[l.look], hi) : "", l.gap, say(LINK[l.kind], hi), l.exact ?? ""])] : []),
  ];
}
