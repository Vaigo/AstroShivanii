"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import PatrikaFrame from "@/components/PatrikaFrame";
import DownloadReportButton from "@/components/DownloadReportButton";
import Divider from "@/components/Divider";
import ResultCTA from "@/components/ResultCTA";
import { fetchTarot, fetchTarotYesNo } from "@/lib/api/endpoints";
import type { TarotCard, TarotYesNoResult } from "@/lib/api/types";
import { ApiError } from "@/lib/api/client";
import { useBackStep } from "@/lib/useBackStep";
import { useArrival, useKept } from "@/lib/useKept";
import { pickField, pickMessageLang } from "@/lib/hindi-labels";

/** Hindi for the Rider-Waite suit domains — the API sends domain in English
 *  only (same wording as GrahaAPI's own Hindi for /tarot/interpretation). */
const DOMAIN_HI: Record<string, string> = {
  "career, passion, energy": "करियर, जुनून, ऊर्जा",
  "emotions, relationships, intuition": "भावनाएं, रिश्ते, अंतर्ज्ञान",
  "thoughts, conflict, communication": "विचार, संघर्ष, संवाद",
  "material, work, finances": "भौतिक जीवन, काम, धन",
};

export type TarotKind = "three" | "yes-no" | "daily";

/** What the three tools share: the drawn cards, the question, and the yes or no when one was asked for. */
interface Reading {
  cards: TarotCard[];
  question: string | null;
  question_hi?: string;
  answer?: TarotYesNoResult["answer"];
}

const KINDS: { kind: TarotKind; href: string; hi: string; en: string }[] = [
  { kind: "three", href: "/tools/tarot/", hi: "3 कार्ड", en: "3 cards" },
  { kind: "yes-no", href: "/tools/tarot/yes-no/", hi: "हाँ या नहीं", en: "Yes or no" },
  { kind: "daily", href: "/tools/tarot/daily/", hi: "आज का कार्ड", en: "Card of the day" },
];

const WORDS = {
  three: {
    h1: { hi: "टैरो कार्ड रीडिंग", en: "Tarot Reading" },
    draw: { hi: "3 कार्ड निकालें", en: "Draw 3 Cards" },
    ask: { hi: "किस विषय में गाइडेंस चाहिए?", en: "What do you seek guidance on?" },
  },
  "yes-no": {
    h1: { hi: "हाँ या नहीं टैरो", en: "Yes or No Tarot" },
    draw: { hi: "जवाब का कार्ड निकालें", en: "Draw the Answer Card" },
    ask: { hi: "जैसे: क्या मुझे यह नौकरी लेनी चाहिए?", en: "For example: should I take this job?" },
  },
  daily: {
    h1: { hi: "आज का टैरो कार्ड", en: "Tarot Card of the Day" },
    draw: { hi: "आज का कार्ड निकालें", en: "Draw Today's Card" },
    ask: { hi: "", en: "" },
  },
};

const ANSWER: Record<TarotYesNoResult["answer"], { hi: string; en: string; textHi: string; textEn: string }> = {
  Yes: { hi: "हाँ", en: "Yes", textHi: "कार्ड का इशारा हाँ की तरफ़ है।", textEn: "The card leans towards yes." },
  No: { hi: "नहीं", en: "No", textHi: "कार्ड का इशारा अभी ना की तरफ़ है।", textEn: "The card leans towards no for now." },
  Maybe: {
    hi: "शायद", en: "Maybe", textHi: "कार्ड साफ़ हाँ या ना नहीं कह रहा। थोड़ा रुककर, पूरी बात देखकर फ़ैसला लें।",
    textEn: "The card gives no clear yes or no. Wait a little and look at the whole matter before you decide.",
  },
};

// Today's card stays the same until the visitor's own midnight: it is kept in their browser only.
const DAY_KEY = "tarot-day";
const dayListeners = new Set<() => void>();
const onDay = (cb: () => void) => { dayListeners.add(cb); return () => { dayListeners.delete(cb); }; };
const localDay = () => new Date().toLocaleDateString("en-CA");
function keptDay(): string | null {
  try {
    const kept = window.localStorage.getItem(DAY_KEY);
    return kept?.startsWith(localDay()) ? kept : null;
  } catch { return null; }
}
function keepDay(reading: Reading) {
  try { window.localStorage.setItem(DAY_KEY, `${localDay()} ${JSON.stringify(reading)}`); } catch { /* storage off: the card is shown, not kept */ }
  dayListeners.forEach((cb) => cb());
}

export default function TarotTool({ kind = "three" }: { kind?: TarotKind }) {
  const { t, lang } = useI18n();
  const isHi = lang === "hi";
  const [question, setQuestion] = useKept("question", "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [drawn, setResult] = useKept<Reading | null>("result", null);
  const kept = useSyncExternalStore(onDay, kind === "daily" ? keptDay : () => null, () => null);
  const today = useMemo<Reading | null>(() => (kept ? JSON.parse(kept.slice(kept.indexOf(" ") + 1)) : null), [kept]);
  const result = drawn ?? today;
  const words = WORDS[kind];
  const resultRef = useRef<HTMLDivElement>(null);

  useArrival(resultRef, drawn);

  // Back button clears the drawn spread (returning to the question) instead of leaving the page.
  useBackStep(!!drawn && kind !== "daily", "tarotResult", () => {
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  async function handleDraw(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      if (kind === "yes-no") {
        const { card, ...rest } = await fetchTarotYesNo(question || undefined);
        setResult({ ...rest, cards: [card] });
      } else {
        const data = await fetchTarot(kind === "daily" ? { spread: "single" } : { question: question || undefined, spread: "three_card" });
        setResult(data);
        if (kind === "daily") keepDay({ cards: data.cards, question: null });
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("form.error"));
    } finally {
      setLoading(false);
    }
  }

  const positions = kind === "yes-no" ? [isHi ? "आपका कार्ड" : "Your card"]
    : kind === "daily" ? [isHi ? "आज का कार्ड" : "Today's card"]
    : isHi ? ["अतीत", "वर्तमान", "भविष्य"] : ["Past", "Present", "Future"];
  // The asked question, or the API's "General guidance" label when none was asked.
  const asked = kind === "daily" ? "" : pickField(result, "question", isHi);
  const positionMeaning = kind !== "three" ? [] : isHi
    ? ["जो ऊर्जा इस स्थिति को यहाँ तक लाई", "अभी आपके इर्द-गिर्द क्या एक्टिव है", "यही रुख रहा तो संभावित दिशा"]
    : ["The energy that brought this here", "What is active around you now", "The likely direction if this course holds"];
  const suitHi: Record<string, string> = {
    major: "मेजर अर्काना — जीवन के बड़े मोड़",
    wands: "वैंड्स (छड़ी) — कर्म, ऊर्जा, जुनून",
    cups: "कप्स (प्याले) — भावनाएँ, रिश्ते",
    swords: "स्वॉर्ड्स (तलवारें) — विचार, संघर्ष",
    pentacles: "पेंटाकल्स (सिक्के) — धन, काम, भौतिक जीवन",
  };
  const suitEn: Record<string, string> = {
    major: "Major Arcana — life's big turning points",
    wands: "Wands — action, energy, passion",
    cups: "Cups — emotions, relationships",
    swords: "Swords — thoughts, conflict",
    pentacles: "Pentacles — money, work, the material",
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "800px" }}>
        <h1 className={`section-heading${isHi ? " devanagari" : ""}`}>{isHi ? words.h1.hi : words.h1.en}</h1>
        <p className="section-heading-hi devanagari">{isHi ? words.h1.en : words.h1.hi}</p>

        <nav className="tarot-kinds" aria-label={isHi ? "टैरो रीडिंग चुनें" : "Choose a tarot reading"}>
          {KINDS.map((k) => (
            <Link key={k.kind} href={k.href} aria-current={k.kind === kind ? "page" : undefined}>{isHi ? k.hi : k.en}</Link>
          ))}
        </nav>

        <div className="tool-explainer" style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          {kind === "yes-no" ? (
            <p className={isHi ? "devanagari" : undefined}>
              {isHi
                ? <>मन में एक सीधा सवाल रखें, जिसका जवाब हाँ या नहीं में हो सके, और <span className="hl">एक कार्ड</span> निकालें। कार्ड इशारा करता है, <span className="hl">फ़ैसला आपका ही रहता है</span>।</>
                : <>Hold one plain question in mind, one that can be answered with yes or no, and draw <span className="hl">one card</span>. The card gives a hint; <span className="hl">the decision stays yours</span>.</>}
            </p>
          ) : kind === "daily" ? (
            <p className={isHi ? "devanagari" : undefined}>
              {isHi
                ? <>सुबह एक कार्ड निकालें और देखें कि आज किस बात पर ध्यान देना है। <span className="hl">दिन में एक ही कार्ड</span> निकलता है: दोबारा खोलने पर वही दिखेगा, नया कार्ड कल।</>
                : <>Draw one card in the morning and see what to pay attention to today. It is <span className="hl">one card a day</span>: open the page again and you see the same one, a new one comes tomorrow.</>}
            </p>
          ) : isHi ? (
            <p className="devanagari">
              यह <span className="hl">3-कार्ड स्प्रेड</span> — अतीत, वर्तमान, भविष्य — आपकी स्थिति की ऊर्जा को
              एक कहानी के रूप में दिखाता है। कार्ड <span className="hl">भाग्य तय नहीं करते</span>, वे इस क्षण की
              संभावनाओं की ओर इशारा करते हैं।
            </p>
          ) : (
            <p>
              This <span className="hl">3-card spread</span> — past, present, future — reads the energy of
              your situation as a story. Cards <span className="hl">don&apos;t fix your fate</span>, they point at
              the possibilities already forming around this moment.
            </p>
          )}
          <p className={`form-hint${isHi ? " devanagari" : ""}`} style={{ marginTop: "0.5rem" }}>
            {isHi
              ? "यह रीडिंग क्लासिक राइडर-वेट-स्मिथ डेक (1909) के 78 कार्डों से की जाती है — यह अभी यहाँ का एकमात्र डेक है।"
              : "This reading draws from the classic Rider-Waite-Smith deck (1909), 78 cards — the only deck currently available here."}
          </p>
        </div>

        <PatrikaFrame style={{ marginBottom: "1.5rem" }}>
          <form onSubmit={handleDraw}>
            {kind !== "daily" && <div className="form-group">
              <label className="form-label" htmlFor="question">
                {kind === "yes-no" ? (isHi ? "आपका हाँ या नहीं वाला सवाल" : "Your yes or no question") : isHi ? "आपका सवाल (ऑप्शनल)" : "Your Question (optional)"}
              </label>
              <input
                id="question"
                type="text"
                className="form-input"
                placeholder={isHi ? words.ask.hi : words.ask.en}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={200}
              />
              <span className="form-hint">
                {kind === "yes-no" ? (isHi
                  ? "एक बार में एक ही सवाल पूछें। लिखना ज़रूरी नहीं, मन में रखकर भी कार्ड निकाल सकते हैं।"
                  : "Ask one question at a time. You may leave this empty and simply hold it in mind.")
                  : isHi
                  ? "पारंपरिक तरीके के अनुसार, कार्ड निकालते समय यह सवाल मन में रखें — इससे नीचे के अर्थ आपकी स्थिति से जोड़ना आसान होगा। खाली छोड़ने पर सामान्य रीडिंग मिलेगी।"
                  : "In classic tarot practice, holding this question in mind while the cards are drawn makes the meanings below easier to relate to your situation. Leave it blank for a general reading."}
              </span>
            </div>}
            {today && kind === "daily" ? (
              <p className={isHi ? "devanagari" : undefined} style={{ textAlign: "center", margin: 0 }}>
                {isHi ? "आपका आज का कार्ड निकल चुका है। नया कार्ड कल निकालें।" : "Your card for today is drawn. Come back tomorrow for a new one."}
              </p>
            ) : (
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%" }}>
                {loading ? t("form.loading") : isHi ? words.draw.hi : words.draw.en}
              </button>
            )}
          </form>
        </PatrikaFrame>

        {error && <p className="form-error">{pickMessageLang(error, isHi)}</p>}

        {loading && (
          <div style={{ textAlign: "center", padding: "2rem" }}>
            <div className="spinner" />
            <p style={{ color: "var(--muted)" }}>{isHi ? "कार्ड फेंटे जा रहे हैं…" : "Shuffling the cards…"}</p>
          </div>
        )}

        {result && !loading && (
          <div ref={resultRef} className="print-area" style={{ scrollMarginTop: "90px" }}>
            <DownloadReportButton filename="AstroShivanii-Tarot-Reading" />
          <PatrikaFrame>
            {asked && (
              <p className={isHi ? "devanagari" : undefined} style={{ fontStyle: "italic", color: "var(--muted)", marginBottom: "1rem", textAlign: "center" }}>
                &quot;{asked}&quot;
              </p>
            )}

            {result.answer && (
              <div className="tarot-answer">
                <strong className={isHi ? "devanagari" : undefined}>{isHi ? ANSWER[result.answer].hi : ANSWER[result.answer].en}</strong>
                <p className={isHi ? "devanagari" : undefined}>{isHi ? ANSWER[result.answer].textHi : ANSWER[result.answer].textEn}</p>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: kind === "three" ? "repeat(3, minmax(0, 1fr))" : "minmax(0, 200px)", justifyContent: "center", gap: "1rem", marginBottom: "1rem" }}>
              {result.cards.map((card, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div className={isHi ? "devanagari" : undefined} style={{ fontSize: "0.8rem", fontWeight: 800, letterSpacing: "0.06em", color: "var(--maroon-deep)", marginBottom: "0.1rem" }}>
                    {positions[i] ?? card.position}
                  </div>
                  {positionMeaning[i] && (
                    <div className={isHi ? "devanagari" : undefined} style={{ fontSize: "0.62rem", color: "var(--muted)", marginBottom: "0.5rem", minHeight: "2em", lineHeight: 1.3 }}>
                      {positionMeaning[i]}
                    </div>
                  )}
                  {/* Rider-Waite scan (public domain, 1909) — reversed cards render upside-down.
                      Plain <img>: the static export serves images as-is (images.unoptimized). */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/tarot/${card.id}.jpg`}
                    alt={`${card.name} (${card.name_hi})${card.reversed ? " — reversed" : ""}`}
                    width={300}
                    height={519}
                    style={{
                      width: "100%",
                      height: "auto",
                      borderRadius: "5px",
                      border: "2px solid var(--gold)",
                      boxShadow: "0 6px 18px rgba(81,19,32,0.3)",
                      transform: card.reversed ? "rotate(180deg)" : undefined,
                      display: "block",
                    }}
                  />
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 700, color: "var(--maroon-deep)", marginTop: "0.5rem" }}>
                    {card.name}
                  </div>
                  <div className="devanagari" style={{ fontSize: "0.8rem", color: "var(--ink-light)" }}>
                    {card.name_hi}
                  </div>
                  {card.reversed && (
                    <span className="devanagari" style={{ display: "inline-block", marginTop: "0.25rem", fontSize: "0.65rem", fontWeight: 700, color: "#8a2f24", border: "1px solid #c0392b", borderRadius: "10px", padding: "0.05rem 0.5rem" }}>
                      ↓ {isHi ? "उल्टा कार्ड" : "Reversed"}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Reversed cards worry people — say plainly what reversal means */}
            {result.cards.some((c) => c.reversed) && (
              <div className="kaal-box" style={{ marginBottom: "1rem" }}>
                <strong className={isHi ? "devanagari" : undefined}>{isHi ? "उल्टा कार्ड क्या होता है?" : "What does a reversed card mean?"}</strong>
                <div className={isHi ? "devanagari" : undefined} style={{ fontSize: "0.78rem" }}>
                  {isHi
                    ? "डरने की बात नहीं — उल्टे कार्ड का अर्थ है वही ऊर्जा रुकी हुई, देर से आने वाली या भीतर की ओर मुड़ी हुई है। यह 'बुरा फल' नहीं, ध्यान देने का संकेत है।"
                    : "Nothing to fear — a reversed card means the same energy is blocked, delayed, or turned inward. It is a point of attention, not a 'bad omen'."}
                </div>
              </div>
            )}

            {/* Per-card interpretations (real API fields: interpretation_en / interpretation_hi) */}
            {result.cards.map((card, i) => {
              const text = isHi ? card.interpretation_hi : card.interpretation_en;
              if (!text) return null;
              const domain = card.domain && isHi ? DOMAIN_HI[card.domain] ?? card.domain : card.domain;
              const elementLine = [pickField(card, "element", isHi), domain].filter(Boolean).join(" · ");
              // Keyword chips: keywords in English mode, their Hindi twin
              // keywords_hi (same order) in Hindi mode. Older API versions send
              // no keywords_hi; Hindi mode then shows no chips rather than
              // English ones. Nothing is lost: on suit cards they are just
              // [domain, rank, element], all already shown in Hindi here, and
              // the Hindi interpretation above carries the major cards' meaning.
              const chips = (isHi ? card.keywords_hi : card.keywords) ?? [];
              return (
                <div key={`interp-${i}`} className="result-box" style={{ marginTop: "0.75rem" }}>
                  <div style={{ display: "flex", gap: "0.9rem", alignItems: "flex-start" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/tarot/${card.id}.jpg`}
                      alt=""
                      aria-hidden="true"
                      width={54}
                      height={93}
                      style={{ width: "54px", height: "auto", borderRadius: "3px", border: "1px solid var(--gold)", flexShrink: 0, transform: card.reversed ? "rotate(180deg)" : undefined }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="result-label">
                        {positions[i] ?? card.position} — {isHi ? card.name_hi : card.name}
                        {card.reversed ? (isHi ? " (उल्टा)" : " (Reversed)") : ""}
                      </div>
                      <p className={`devanagari`} style={{ fontSize: "0.72rem", color: "var(--muted)", margin: "0.1rem 0 0.4rem" }}>
                        {isHi ? suitHi[card.suit] ?? card.suit : suitEn[card.suit] ?? card.suit}
                      </p>
                      <p className={isHi ? "devanagari" : undefined} style={{ fontSize: "0.9rem", color: "var(--ink-light)", lineHeight: 1.7 }}>
                        {text}
                      </p>
                      {chips.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginTop: "0.5rem" }}>
                          {chips.slice(0, 4).map((k) => (
                            <span key={k} className={`trait-chip${isHi ? " devanagari" : ""}`} style={{ fontSize: "0.68rem" }}>{k}</span>
                          ))}
                        </div>
                      )}
                      {elementLine && (
                        <p className={isHi ? "devanagari" : undefined} style={{ fontSize: "0.72rem", color: "var(--muted)", marginTop: "0.4rem" }}>
                          {elementLine}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {result.cards.length >= 3 && (
              <div className="result-box" style={{ marginTop: "0.75rem", background: "rgba(201,154,58,0.08)" }}>
                <div className="result-label">{isHi ? "तीनों कार्ड मिलाकर" : "Reading the Three Together"}</div>
                <p className={isHi ? "devanagari" : undefined} style={{ fontSize: "0.9rem", color: "var(--ink-light)", lineHeight: 1.7 }}>
                  {isHi ? (
                    <>
                      <span className="hl">{result.cards[0].name_hi}</span> ने जो नींव रखी, वह{" "}
                      <span className="hl">{result.cards[1].name_hi}</span> में आपके अभी के अनुभव के रूप में
                      दिख रही है — और यह ऊर्जा <span className="hl">{result.cards[2].name_hi}</span> की दिशा में
                      बढ़ रही है, अगर आप अभी का यही रुख बनाए रखें।
                    </>
                  ) : (
                    <>
                      What <span className="hl">{result.cards[0].name}</span> set in motion is now showing up
                      as your <span className="hl">{result.cards[1].name}</span> present — and if that stays on
                      its current course, it is moving toward <span className="hl">{result.cards[2].name}</span>.
                    </>
                  )}
                </p>
              </div>
            )}

            <Divider />
            <ResultCTA
              question={kind === "daily" ? "" : question.trim()}
              hook={question.trim() && kind !== "daily" ? {
                en: "The cards show how things feel right now. For a clear answer, Shivanii studies your birth chart herself and replies on WhatsApp within 24 hours.",
                hi: "कार्ड बताते हैं कि अभी हालात कैसे हैं। साफ़ जवाब के लिए शिवानी जी ख़ुद आपकी कुंडली देखती हैं और 24 घंटे में WhatsApp पर जवाब देती हैं।",
              } : {
                en: "The cards show how things feel right now. If one question is on your mind (job, marriage, money), your birth chart gives a clearer answer to it.",
                hi: "कार्ड बताते हैं कि अभी हालात कैसे हैं। अगर मन में कोई एक सवाल है (नौकरी, शादी, पैसा), तो उसका साफ़ जवाब आपकी कुंडली से मिलता है।",
              }}
              waText={`Namaste Shivanii ji! I drew a tarot spread on your website${result.question ? ` about: "${pickField(result, "question", false)}"` : ""}. I would like a proper Prashna reading for my question.`}
              reading={{ href: "/readings/ask-one-question", labelEn: "Ask Shivanii Directly ₹499", labelHi: "शिवानी जी से सीधे पूछें ₹499" }}
            />
          </PatrikaFrame>
          </div>
        )}
      </div>
    </section>
  );
}
