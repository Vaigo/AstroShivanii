"use client";
/** "कहाँ से गिनें": the chart counted from the lagna, the Moon, the Sun, any other house or any other graha. */
import { GRAHAS, type Graha } from "./data";
import { matter } from "./read";
import { Term } from "./Term";
import { turnText, whose, type Turn } from "./turn";
import { gname, StyleSwitch, Switch, type Style } from "./ui";

const FIRST = ["lagna", "Moon", "Sun"] as const, HOUSES = Array.from({ length: 11 }, (_, i) => i + 2);
/** `look`: the chart's style, chosen here on a phone, where the chart's own heading has no room for it. */
export default function TurnBar({ turn, set, hi, look }: { turn: Turn; set: (t: Turn) => void; hi: boolean; look?: { style: Style; setStyle: (s: Style) => void } }) {
  const now: string = !turn ? "lagna" : "graha" in turn ? turn.graha : `h${turn.house}`, near = (FIRST as readonly string[]).includes(now);
  const take = (v: string) => set(v === "lagna" || !v ? null : v[0] === "h" ? { house: +v.slice(1) } : { graha: v as Graha });
  return (
    <div className={`wb-turn${turn ? " on" : ""}`}>
      <b><Term id="turn">{hi ? "भाव कहाँ से गिनें" : "Count houses from"}</Term></b>
      <Switch value={near ? now : ""} set={take} label={hi ? "भाव कहाँ से गिनें" : "Count houses from"} options={FIRST.map((v): [string, string] => [v, v === "lagna" ? (hi ? "लग्न" : "Lagna") : gname(v, hi)])} />
      <select value={near ? "" : now} className={near ? "" : "on"} onChange={(e) => take(e.target.value)} aria-label={hi ? "दूसरा भाव या ग्रह चुनें" : "Choose another house or graha"}>
        <option value="">{hi ? "दूसरा भाव या ग्रह" : "Another house or graha"}</option>
        <optgroup label={hi ? "भाव" : "House"}>{HOUSES.map((h) => <option key={h} value={`h${h}`}>{hi ? `भाव ${h}` : `House ${h}`}: {whose(h, hi) === matter(h, hi) ? matter(h, hi) : `${whose(h, hi)}`}</option>)}</optgroup>
        <optgroup label={hi ? "ग्रह" : "Graha"}>{GRAHAS.filter((g) => g !== "Moon" && g !== "Sun").map((g) => <option key={g} value={g}>{gname(g, hi)}</option>)}</optgroup>
      </select>
      {look && <div className="wb-look"><b>{hi ? "कुंडली का स्टाइल" : "Chart style"}</b><StyleSwitch hi={hi} {...look} /></div>}
      {turn && <p aria-live="polite"><strong>{turnText(turn, hi)}</strong> {hi ? "राशि, अंश, बल, योग और दशा वही हैं।" : "Signs, degrees, strength, yogas and dasha stay the same."} <button type="button" className="wb-link" onClick={() => set(null)}>{hi ? "जन्म लग्न पर लौटें" : "Back to the birth lagna"}</button></p>}
    </div>
  );
}
