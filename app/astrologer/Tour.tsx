"use client";
/** Six steps for the first visit. The page stays as it is; one piece of it is lit and a card beside it says what it is for. */
import { useEffect, useRef, useState } from "react";

interface Step { /** the piece to light: the first of these that is on the screen */ at: string[]; hi: [string, string]; en: [string, string] }
const STEPS: Step[] = [
  { at: [".wb-client"], hi: ["कुंडली यहाँ से चुनें", "इसे दबाकर सेव की हुई कुंडली खोलें। पास का “नई कुंडली” बटन (फ़ोन पर + का निशान) नाम, तारीख़, समय और शहर से नई कुंडली बनाता है।"], en: ["Choose a chart here", "Press it to open a saved chart. “New chart” beside it makes one from a name, date, time and city."] },
  { at: [".wb-asks"], hi: ["सवाल से देखें", "विवाह, नौकरी, धन या घर चुनें। भाव, स्वामी, कारक, योग, दशा और गोचर एक ही पेज पर मिलेंगे।"], en: ["Ask by question", "Pick marriage, work, money or home. House, lord, karaka, yogas, dasha and transit come on one page."] },
  { at: [".wb-home .wb-glance", ".wb-three"], hi: ["एक नज़र में", "हर टूल के ऊपर उस कुंडली का नतीजा लिखा है, वजह के साथ। नीचे बिंदी वाला कोई शब्द दबाएँ तो उसका मतलब खुलता है।"], en: ["At a glance", "Each tool opens with what it shows for this chart, and why. Press a dotted word for its meaning."] },
  { at: [".wb-charts.first"], hi: ["ग्रह या भाव दबाएँ", "कुंडली में किसी ग्रह या भाव को दबाएँ। उसका बल, योग, दशा का समय और आज का गोचर एक साथ खुलेगा।"], en: ["Press a graha or a house", "Press one in the chart: its strength, yogas, dasha times and today's transit open together."] },
  { at: [".wb-find", ".wb-top .seek"], hi: ["कुछ भी खोजें", "“मंगल दोष”, “शनि” या किसी योग का नाम लिखें, सीधे वही खुलेगा।"], en: ["Search anything", "Type “Mangal dosha”, “Saturn” or the name of a yoga and it opens straight away."] },
  { at: [".wb-allof", ".wb-tabs button:last-child"], hi: ["हर कैलकुलेशन यहाँ", "“सभी टूल” दबाएँ: दशा, गोचर, मिलान, मुहूर्त, लाल किताब, सब एक ही पेज पर, काम के हिसाब से।"], en: ["Every calculation is here", "Press “All tools”: dasha, transits, matching, muhurta, Lal Kitab, all on one page, grouped by the work."] },
];
interface Hole { x: number; y: number; w: number; h: number }
const seen = (q: string) => { const el = document.querySelector(q), r = el?.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 ? el : null; };

export default function Tour({ hi, end }: { hi: boolean; end: () => void }) {
  const [i, setI] = useState(0), [hole, setHole] = useState<Hole | null>(null), box = useRef<HTMLDialogElement>(null), s = STEPS[i], last = i === STEPS.length - 1;
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal(); }, []);
  useEffect(() => {
    const el = STEPS[i].at.map(seen).find(Boolean), H = window.innerHeight;
    if (el) el.scrollIntoView({ block: el.getBoundingClientRect().height > H - 250 ? "start" : "center" });
    // the page may still be filling in, so the light follows its piece
    const place = () => { const r = el?.getBoundingClientRect(); if (r) setHole((o) => { const y = r.top - 6, n = { x: r.left - 6, y, w: r.width + 12, h: y > 214 ? r.height + 12 : Math.min(r.height + 12, H - y - 232) }; return o && o.x === n.x && o.y === n.y && o.w === n.w && o.h === n.h ? o : n; }); };
    const first = requestAnimationFrame(place), beat = window.setInterval(place, 200);
    return () => { cancelAnimationFrame(first); window.clearInterval(beat); };
  }, [i]);
  const W = typeof window === "undefined" ? 0 : window.innerWidth, H = typeof window === "undefined" ? 0 : window.innerHeight;
  const under = hole && hole.y + hole.h + 214 < H, spot: React.CSSProperties = !hole ? { visibility: "hidden" } : { left: Math.max(12, Math.min(hole.x, W - 372)), ...(under ? { top: hole.y + hole.h + 10 } : hole.y > 214 ? { bottom: H - hole.y + 10 } : { bottom: 12 }) };
  return (
    <dialog ref={box} className="wb-tour" onClose={end} aria-labelledby="wb-tour-step">
      {hole && <i className="hole" style={{ left: hole.x, top: hole.y, width: hole.w, height: hole.h }} />}
      <section style={spot} aria-live="polite">
        <small>{i + 1} / {STEPS.length}</small><h2 id="wb-tour-step">{(hi ? s.hi : s.en)[0]}</h2><p>{(hi ? s.hi : s.en)[1]}</p>
        <footer><button type="button" className="wb-link" onClick={end}>{last ? "" : hi ? "छोड़ें" : "Skip"}</button>
          {i > 0 && <button type="button" className="wb-get" onClick={() => setI(i - 1)}>{hi ? "पीछे" : "Back"}</button>}
          <button type="button" className="wb-new" autoFocus onClick={() => (last ? end() : setI(i + 1))}>{last ? (hi ? "शुरू करें" : "Start") : hi ? "आगे" : "Next"}</button></footer>
      </section>
    </dialog>
  );
}
