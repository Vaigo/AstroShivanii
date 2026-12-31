/** The desk's search: one list of everything that can be opened, and a match that forgives spelling. "mangal dosh", "manglik"
 *  and "मंगल दोष" find the same thing. Pure functions; Find.tsx draws them. */
import { GRAHA, GRAHAS, TOOL_GROUPS, VARGAS, type ChartData, type Client, type Graha, type Two, type YogaData } from "./data";
import { lordName, lordOf, matter, nth, POWER, powerOf, sn } from "./read";
import { TERMS } from "./terms";
import { mangalLine, MATTERS } from "./topics";

export type Open =
  | { to: "tool"; tool: string; aim?: string } | { to: "word"; id: string } | { to: "graha"; graha: Graha } | { to: "house"; house: number } | { to: "varga"; varga: string } | { to: "client"; id: string };
export interface Entry { key: string; name: Two; /** what it is, beside the name */ kind: Two; /** what it comes to in the open chart */ note: string; open: Open; /** the bones of its two names, of what else it is called, and of the words that lead to it */ names: string[][]; alias: string[]; also: string[] }

/** Devanagari written in roman letters, without the "a" that a consonant carries: the bones drop it anyway. */
const LATIN: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "ch", ज: "j", झ: "jh", ञ: "n", ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n", प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", ळ: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h", अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o", ऍ: "e",
  "\u093e": "a", "\u093f": "i", "\u0940": "i", "\u0941": "u", "\u0942": "u", "\u0943": "ri", "\u0945": "e", "\u0947": "e", "\u0948": "ai", "\u0949": "o", "\u094b": "o", "\u094c": "au", "\u0901": "n", "\u0902": "n",
};
const latin = (t: string) => t.normalize("NFD").replace(/\u091c\u094d\u091e/g, "gy").replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/[\u0900-\u097f]/g, (c) => LATIN[c] ?? "");
/** The bones of a word: small sounds, doubled letters and whatever people write in different ways are dropped, so that
 *  "mangal", "मंगल" and "mangala" are one. */
function bone(word: string): string {
  const w = word.replace(/au/g, "o").replace(/ai/g, "e").replace(/z/g, "j").replace(/sh/g, "s").replace(/chh?/g, "c").replace(/ph/g, "f").replace(/([kgjtdbr])h/g, "$1").replace(/ee|y/g, "i").replace(/oo/g, "u").replace(/w/g, "v").replace(/q/g, "k").replace(/x/g, "ks").replace(/m(?=[sbp])/g, "n");
  return (w.charAt(0) + w.slice(1).replace(/a/g, "")).replace(/(.)\1+/g, "$1");
}
export const bones = (text: string): string[] => latin(text.toLowerCase()).split(/[^a-z0-9]+/).filter(Boolean).map((w) => (/^[0-9]+$/.test(w) ? w : bone(w)));

const ROMAN: Record<Graha, string> = {
  Sun: "surya suraj ravi", Moon: "chandra chand som", Mars: "mangal kuja bhauma", Mercury: "budh budha", Jupiter: "guru brihaspati", Venus: "shukra", Saturn: "shani", Rahu: "rahu", Ketu: "ketu",
};
/** What people call the tools: whole names, with a comma between them. */
const TOOL_WORDS: Record<string, string> = {
  numbers: "sare number, saare number, ginti, all numbers, table, ank, ansh, degrees, excel, sphut, saham, antardasha ki tarikh",
  main: "kundli, janam kundli, lagna kundli, chart, home", topic: "sawal, vishay", varga: "varg kundli, divisional charts", yoga: "yog, raj yog, dhan yog", two: "do kundli, do kundliyan, compare charts, tulna, synastry, D-1 aur D-9 ek saath", special: "vishesh ansh, nau tara, gandant, pushkar, mrityu bhag, sphut", dasha: "dasha, mahadasha, antardasha, vimshottari",
  gochar: "gochar, transit, aaj ke grah", skyfind: "gochar khoj, transit search, kab aayega, grah kab, shani kab", skymonth: "gochar calendar, gochar panna, mahine ka gochar, transit calendar, aspectarian", sadesati: "sade sati, dhaiya, shani sade sati, panoti", otherdasha: "yogini dasha, yogini, ashtottari, kalachakra dasha, narayan dasha, ayu dasha, aayu, shool dasha, shoola, sthir dasha, brahma dasha, manduk dasha, longevity", events: "ghatna, janm samay, birth time, rectification", sudarshana: "sudarshan", sbc: "sarvatobhadra, vedh, kota chakra, kot chakra, kila, durg, fort, mukadma, court case",
  varsh: "varshfal, tajik, annual chart, saal, tripataki, tripatki, tri pataki, tithi pravesh, tithi pravesha", shadbala: "shad bal, bhav bal, taqat", ashtak: "ashtakvarga, bindu, sarvashtakavarga", jaimini: "chara dasha, arudh pad, karak", kp: "krishnamurti, kp system", lalkitab: "lal kitab, upay, totke, remedy", medini: "medini jyotish, mundane, desh ki kundli, rajneeti, varsh ka raja, raja mantri, samvatsar, sankranti kundli, mausam, shapath, swearing in, event chart", report: "pdf, print, chhapna, watermark, nishan, logo, mera naam",
  today: "aaj ka kaam, aaj, today, birthday, janmdin, reminder, yaad, follow up, dasha badal, client list", milan: "kundli milan, gun milan, guna milan, matching, melapak, nakshatra milan, naam se milan, name matching, kai rishte, sab rishte, rishta, rishton ka milan, many matches, proposals, shortlist, bulk", muhurta: "muhurat, shubh muhurat, vivah muhurat, griha pravesh", post: "aaj ki post, daily post, post, status, whatsapp status, status image, panchang image, panchang photo, poster, instagram, facebook, social media", panchang: "panchang, aaj ka panchang, rahu kaal, choghadiya, gowri panchangam, gauri panchang, nalla neram, tyohar, festival", eclipse: "grahan, surya grahan, chandra grahan, sutak, eclipse", prashna: "prashna, horary", settings: "setting, paddhati",
};
const HOUSE_WORDS = ["pratham, pehla, tanu, lagnesh", "dwitiya, dusra, dhanesh", "tritiya, teesra, sahaj, tritiyesh", "chaturth, chautha, sukh, chaturthesh", "pancham, panchva, suta, panchamesh", "shashth, chhatha, ripu, shashthesh", "saptam, satva, saptamesh", "ashtam, aathva, ashtamesh", "navam, nauva, bhagyesh, navamesh", "dasham, dasva, karmesh, dashamesh", "ekadash, gyarahva, labhesh, ekadashesh", "dwadash, barahva, vyayesh, dwadashesh"];
const ORDINAL = ["पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ", "आठवाँ", "नौवाँ", "दसवाँ", "ग्यारहवाँ", "बारहवाँ"];
const VARGA_WORDS: Record<string, string> = { D9: "navansh, navmansh", D10: "dashansh", D7: "saptansh", D3: "dreshkan", D4: "chaturthansh", D12: "dwadashansh", D60: "shashtyansh", D30: "trinshansh" };

/** Everything that can be opened, in the order that wins when two match alike. `rows`: the names on the Settings page. */
export function entriesOf(c: ChartData | null, yoga: YogaData | null, clients: Client[], rows: Two[], hi: boolean): Entry[] {
  const out: Entry[] = [], put = (key: string, name: Two, kind: Two, note: string, alias: string, open: Open, also = "") => out.push({ key, name, kind, note, open, names: [bones(name.hi), bones(name.en)], alias: alias.split(",").map((x) => bones(x).join("")), also: bones(`${alias} ${also}`) });
  put("mangaldosh", { hi: "मंगल दोष", en: "Mangal dosha" }, { hi: "इस कुंडली में", en: "In this chart" }, c ? mangalLine(c, hi).b : "", "manglik, mangalik, kuja dosh", { to: "tool", tool: "topic", aim: "marriage/mangal" });
  for (const m of MATTERS) put(`q-${m.id}`, m, { hi: "सवाल", en: "Question" }, hi ? m.sub.hi : m.sub.en, m.find.replace(/ /g, ","), { to: "tool", tool: "topic", aim: m.id });
  for (const g of GRAHAS) put(`g-${g}`, GRAHA[g], { hi: "ग्रह", en: "Graha" }, c ? (hi ? `भाव ${c.planets[g].house}, ${sn(c.planets[g].sign_index, hi)}` : `House ${c.planets[g].house}, ${sn(c.planets[g].sign_index, hi)}`) : "", ROMAN[g].replace(/ /g, ","), { to: "graha", graha: g });
  for (const t of TOOL_GROUPS.flatMap((x) => x.tools)) put(`t-${t.id}`, t, { hi: "टूल", en: "Tool" }, hi ? t.whatHi : t.whatEn, TOOL_WORDS[t.id] ?? "", { to: "tool", tool: t.id }, `${t.whatHi} ${t.whatEn}`);
  for (let h = 1; h <= 12; h++) put(`h-${h}`, { hi: `भाव ${h}`, en: `House ${h}` }, { hi: "भाव", en: "House" }, `${matter(h, hi)}${c ? `, ${lordName(h, hi)} ${hi ? GRAHA[lordOf(c, h)].hi : lordOf(c, h)}` : ""}`,
    `${HOUSE_WORDS[h - 1]}, ${nth(h)} house, ${h} bhav, ${lordName(h, true)}, ${lordName(h, false)}`, { to: "house", house: h }, `${ORDINAL[h - 1]} ${matter(h, true)} ${matter(h, false)}`);
  for (const v of VARGAS) put(`v-${v.id}`, v, { hi: "वर्ग", en: "Varga" }, `${v.id.replace("D", "D-")}, ${hi ? v.forHi : v.forEn}${c ? (hi ? `, लग्न ${sn(c.vargas[v.id].lagna, hi)}` : `, lagna ${sn(c.vargas[v.id].lagna, hi)}`) : ""}`, `${v.id.replace("D", "D-")}, ${VARGA_WORDS[v.id] ?? ""}`, v.id === "D1" ? { to: "tool", tool: "main" } : { to: "varga", varga: v.id }, `${v.id} ${v.forHi} ${v.forEn}`);
  for (const y of yoga?.found ?? []) put(`y-${y.id}`, y, { hi: "योग", en: "Yoga" }, `${hi ? "बना है" : "Formed"}, ${hi ? POWER[powerOf(y, yoga!.planets)].hi : POWER[powerOf(y, yoga!.planets)].en.toLowerCase()}`, "", { to: "tool", tool: "yoga", aim: y.id }, "yog");
  for (const y of yoga?.absent ?? []) put(`y-${y.id}`, y, { hi: "योग", en: "Yoga" }, hi ? "इस कुंडली में नहीं बना" : "Not formed in this chart", "", { to: "tool", tool: "yoga", aim: y.id }, "yog");
  for (const t of TERMS) put(`w-${t.id}`, t, { hi: "शब्द", en: "Word" }, hi ? "मतलब और इस कुंडली का नतीजा" : "Its meaning, and what it comes to here", "", { to: "word", id: t.id }, t.also);
  rows.forEach((r, i) => put(`s-${i}`, r, { hi: "सेटिंग", en: "Setting" }, hi ? "अपना तरीक़ा बदलें" : "Change your method", "", { to: "tool", tool: "settings" }, "setting"));
  for (const p of clients) put(`c-${p.id}`, { hi: p.name, en: p.name }, { hi: "कुंडली", en: "Chart" }, `${p.dob}, ${p.place.split(",")[0]}`, "", { to: "client", id: p.id }, `${p.place} ${p.dob}`);
  return out;
}

/** The best first: its own name, then what else it is called, then words that only begin alike. Every word that was typed must
 *  begin some word of the entry; "gajakesari" and "gaja kesari" are the same. Among equals the order above holds, and a
 *  tool comes before the meaning of its name. */
export function find(list: Entry[], typed: string, most = 24): Entry[] {
  const q = bones(typed), whole = q.join("");
  if (!whole) return [];
  const begins = (words: string[]) => q.every((w) => words.some((x) => x.startsWith(w)));
  const got = list.flatMap((e) => {
    const joined = e.names.map((n) => n.join(""));
    const s = joined.includes(whole) ? (e.open.to === "word" ? 1 : 0) : e.alias.includes(whole) ? 1 : joined.some((n) => n.startsWith(whole)) ? 2 : e.names.some(begins) ? 3 : e.alias.some((a) => a.startsWith(whole)) ? 4 : q.every((w) => e.also.includes(w)) ? 5 : begins([...e.names.flat(), ...e.also]) ? 6 : -1;
    return s < 0 ? [] : [{ e, s }];
  });
  return got.sort((a, b) => a.s - b.s).slice(0, most).map((x) => x.e);
}
