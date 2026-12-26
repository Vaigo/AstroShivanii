"use client";
/** The eight kootas as the matching page draws them, from two charts or from two birth stars alone. */
import { TARA_WORD, type Graha, type MilanData } from "./data";
import { Term } from "./Term";
import { gname, sname, Table, Tag } from "./ui";

export type Ashtakoot = MilanData["full"]["ashtakoot"];
const W: Record<string, string> = {
  Brahmin: "ब्राह्मण", Kshatriya: "क्षत्रिय", Vaishya: "वैश्य", Shudra: "शूद्र", chatushpada: "चतुष्पद", manava: "मानव", jalchar: "जलचर", vanchar: "वनचर", keeta: "कीट",
  horse: "अश्व", elephant: "गज", sheep: "मेष", serpent: "सर्प", dog: "श्वान", cat: "मार्जार", rat: "मूषक", cow: "गौ", buffalo: "महिष", tiger: "व्याघ्र", deer: "मृग", hare: "मृग", monkey: "वानर", mongoose: "नकुल", lion: "सिंह",
  Deva: "देव", Manushya: "मनुष्य", Rakshasa: "राक्षस", Aadi: "आदि", Adi: "आदि", Madhya: "मध्य", Antya: "अंत्य",
};
export const RAJJU = [["पाद", "Feet"], ["कटि", "Waist"], ["नाभि", "Navel"], ["कंठ", "Throat"], ["सिर", "Head"]];
export const KOOTS: Array<[string, string, string, string, string, string?]> = [
  ["varna", "वर्ण", "Varna", "काम का मेल", "Work", "varna"], ["vashya", "वश्य", "Vashya", "आपसी खिंचाव", "Pull", "group"], ["tara", "तारा", "Tara", "भाग्य और स्वास्थ्य", "Fortune, health"], ["yoni", "योनि", "Yoni", "निकटता", "Closeness", "yoni"],
  ["graha_maitri", "ग्रह मैत्री", "Graha maitri", "मन की दोस्ती", "Friendship", "moon_sign_lord"], ["gana", "गण", "Gana", "स्वभाव", "Temperament", "gana"], ["bhakoot", "भकूट", "Bhakoot", "परिवार और धन", "Family, money"], ["nadi", "नाड़ी", "Nadi", "संतान और स्वास्थ्य", "Children, health", "nadi"],
];
export const KOOT_NAMES = KOOTS.map(([k, h, e]): [string, string, string] => [k, h, e]);
export const toneOf = (total: number) => (total >= 25 ? "good" : total >= 18 ? "mid" : "bad");

/** What one side brings to a koota. `signs`: the two Moon signs. */
function side(A: Ashtakoot, signs: Record<"boy" | "girl", number>, k: string, part: string | undefined, who: "boy" | "girl", hi: boolean): string {
  const r = A[k];
  if (k === "graha_maitri") return gname(r[`${who}_moon_sign_lord`] as Graha, hi);
  if (k === "tara") { const t = Object.values(TARA_WORD)[+(r[`tara_from_${who === "boy" ? "girl" : "boy"}`] as number) - 1]; return hi ? t.hi : t.en; }
  if (k === "bhakoot") return sname(signs[who], hi);
  const v = String(r[`${who}_${part}`]);
  return hi ? (W[v] ?? v) : v;
}

export const kootRows = (A: Ashtakoot, signs: Record<"boy" | "girl", number>, hi: boolean) => [hi ? ["कूट", "वर", "वधू", "अंक", "कुल"] : ["Koota", "Groom", "Bride", "Points", "Out of"],
  ...KOOTS.map(([k, h, e, , , part]) => [hi ? h : e, side(A, signs, k, part, "boy", hi), side(A, signs, k, part, "girl", hi), A[k].score, A[k].max]), [hi ? "कुल" : "Total", "", "", A.total, 36]];

export function Koots({ A, signs, hi, upTo }: { A: Ashtakoot; signs: Record<"boy" | "girl", number>; hi: boolean; /** the higher total, when the stars alone leave a koota open */ upTo?: number | null }) {
  return (
    <div className="wb-split narrow-left">
      <section className={`wb-card wb-gauge ${toneOf(A.total)}`}>
        <svg viewBox="0 0 220 128" aria-hidden="true"><path d="M20 112A90 90 0 0 1 200 112" /><path className="on" d="M20 112A90 90 0 0 1 200 112" pathLength={36} strokeDasharray={`${A.total} 100`} /><path className="mark" d="M110 40v-26" transform={`rotate(${(18 / 36) * 180 - 90} 110 112)`} /></svg>
        <p><b>{A.total}</b> / 36</p><strong>{hi ? A.verdict_hi : A.verdict}</strong><small>{upTo ? (hi ? `चंद्र के अंश के अनुसार ${upTo} तक हो सकते हैं` : `Up to ${upTo}, by the Moon's exact degree`) : hi ? "18 से ऊपर मिलान माना जाता है" : "18 and above is accepted"}</small>
        {A.nadi.nadi_dosha === true && <Tag k="bad">{hi ? "नाड़ी दोष" : "Nadi dosha"}</Tag>}{A.bhakoot.score === 0 && <Tag k="bad">{hi ? "भकूट दोष" : "Bhakoot dosha"}</Tag>}{A.gana.score === 0 && <Tag k="bad">{hi ? "गण दोष" : "Gana dosha"}</Tag>}
      </section>
      <section className="wb-card wb-koots"><Table head={hi ? ["कूट", "वर", "वधू", "", "अंक"] : ["Koota", "Groom", "Bride", "", "Points"]} rows={KOOTS.map(([k, h, e, fh, fe, part]) => ({ key: k, cells: [<><b>{k === "nadi" || k === "bhakoot" ? <Term id={k}>{hi ? h : e}</Term> : hi ? h : e}</b> <span>{hi ? fh : fe}</span></>, side(A, signs, k, part, "boy", hi), side(A, signs, k, part, "girl", hi), <div key="t" className="wb-track"><i className={A[k].score === 0 ? "weak" : ""} style={{ width: `${(A[k].score / A[k].max) * 100}%` }} /></div>, <><b>{A[k].score}</b> / {A[k].max}</>] }))} /></section>
    </div>
  );
}
