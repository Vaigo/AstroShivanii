"use client";

import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import PatrikaFrame from "@/components/PatrikaFrame";
import DownloadReportButton from "@/components/DownloadReportButton";
import Divider from "@/components/Divider";
import ResultCTA from "@/components/ResultCTA";
import { fetchRashifal, fetchWeeklyRashifal } from "@/lib/api/endpoints";
import type { RashiPrediction, WeeklyRashifalResult } from "@/lib/api/types";
import { starLabelEn, starLabelHi, starTone } from "@/lib/daily-data";
import { ApiError } from "@/lib/api/client";
import { useBackStep } from "@/lib/useBackStep";
import { useArrival, useKept } from "@/lib/useKept";
import { PLANET_HI, colorHi, weekdayHi, pickMessageLang } from "@/lib/hindi-labels";
import { todayInZone } from "@/lib/timezone";
import { fmtDay } from "@/lib/hi-date";

/* ︎ forces TEXT presentation — without it Windows/Android render zodiac
   glyphs as colored emoji, which clashes with the parchment theme. */
const RASHIS = [
  { en: "Aries", hi: "मेष", glyph: "♈︎" }, { en: "Taurus", hi: "वृषभ", glyph: "♉︎" }, { en: "Gemini", hi: "मिथुन", glyph: "♊︎" },
  { en: "Cancer", hi: "कर्क", glyph: "♋︎" }, { en: "Leo", hi: "सिंह", glyph: "♌︎" }, { en: "Virgo", hi: "कन्या", glyph: "♍︎" },
  { en: "Libra", hi: "तुला", glyph: "♎︎" }, { en: "Scorpio", hi: "वृश्चिक", glyph: "♏︎" }, { en: "Sagittarius", hi: "धनु", glyph: "♐︎" },
  { en: "Capricorn", hi: "मकर", glyph: "♑︎" }, { en: "Aquarius", hi: "कुंभ", glyph: "♒︎" }, { en: "Pisces", hi: "मीन", glyph: "♓︎" },
];

// The five areas of life, each on its own: no combined "overall" (see lib/daily-data.ts for why)
const DOMAINS = [
  { key: "career",  en: "Career", hi: "करियर" },
  { key: "love",    en: "Love & Relationships", hi: "प्रेम और रिश्ते" },
  { key: "health",  en: "Health", hi: "स्वास्थ्य" },
  { key: "finance", en: "Finance", hi: "धन" },
  { key: "spirit",  en: "Spiritual", hi: "आध्यात्म" },
] as const;

/** Stars, with (when given) the good/bad word for them beside them, or under them when `stacked`. */
function StarRating({ rating, label, stacked }: { rating: number; label?: string; stacked?: boolean }) {
  const row = (
    <div role="img" aria-label={label ? `${rating}/5 — ${label}` : `${rating}/5`} style={{ display: "flex", gap: "0.2rem" }}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden="true" style={{ color: i < Math.round(rating) ? "var(--gold)" : "rgba(201,154,58,0.3)", fontSize: stacked ? "0.8rem" : "1rem" }}>★</span>
      ))}
    </div>
  );
  if (!label) return row;
  return (
    <div style={{ display: "flex", flexDirection: stacked ? "column" : "row", alignItems: stacked ? "center" : "center", gap: stacked ? "0.05rem" : "0.5rem" }}>
      {row}
      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: starTone(rating) }}>{label}</span>
    </div>
  );
}

export default function RashifalTool() {
  const { t, lang } = useI18n();
  const isHi = lang === "hi";
  const [selectedRashi, setSelectedRashi] = useKept("selectedRashi", "Aries");
  const [view, setView] = useKept<"daily" | "weekly">("view", "daily");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useKept<RashiPrediction | null>("result", null);
  const [weeklyResult, setWeeklyResult] = useKept<WeeklyRashifalResult | null>("weeklyResult", null);
  const [forDate, setForDate] = useKept("forDate", "");
  const resultRef = useRef<HTMLDivElement>(null);

  useArrival(resultRef, result || weeklyResult);

  // Back button clears the result (returning to the rashi picker) instead of leaving the page.
  useBackStep(!!result || !!weeklyResult, "rashifalResult", () => {
    setResult(null);
    setWeeklyResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  async function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    setWeeklyResult(null);
    try {
      // "Today" must be IST's calendar date, not the browser's UTC date —
      // the API defaults tz to 5.5 (IST) for day boundaries, so an
      // early-morning IST visitor must not get yesterday's rashifal because
      // new Date().toISOString() would still be showing UTC's previous day.
      const today = todayInZone("Asia/Kolkata", new Date());
      if (view === "weekly") {
        const data = await fetchWeeklyRashifal(selectedRashi, today);
        setWeeklyResult(data);
      } else {
        // The API returns all 12 rashis for the date; pick the selected one.
        const data = await fetchRashifal(today);
        const mine = data.rashifal.find((r) => r.rashi_en === selectedRashi) ?? null;
        if (!mine) throw new ApiError(500, "NOT_FOUND", "Rashi not found in response");
        setForDate(data.date);
        setResult(mine);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("form.error"));
    } finally {
      setLoading(false);
    }
  }

  const texts = result ? (isHi ? result.predictions_hi : result.predictions_en) : null;

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "760px" }}>
        <h1 className={`section-heading${isHi ? " devanagari" : ""}`}>{isHi ? "दैनिक राशिफल" : "Daily Rashifal"}</h1>
        <p className="section-heading-hi devanagari">{isHi ? "Daily Rashifal" : "दैनिक राशिफल"}</p>

        <div className="tool-explainer" style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          {isHi ? (
            <p className="devanagari">
              राशिफल आपकी <span className="hl">चंद्र राशि</span> पर आधारित है — आज ग्रहों का <span className="hl">गोचर (transit)</span> उस
              राशि के लिए जीवन के हर क्षेत्र पर कैसे असर डालता है, इसका सामान्य संकेत। यह सबके लिए एक-जैसा है;
              आपकी अपनी कुंडली का बारीक असर अलग हो सकता है।
            </p>
          ) : (
            <p>
              Your rashifal is based on your <span className="hl">moon sign</span> — a general signal of how
              today&apos;s planetary <span className="hl">transits</span> touch each area of life for that sign.
              It&apos;s the same for everyone born under it; your own chart can shift the details.
            </p>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginBottom: "1rem" }}>
          <button
            type="button"
            className={`btn btn-sm ${view === "daily" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setView("daily")}
          >
            {isHi ? "आज" : "Today"}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${view === "weekly" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setView("weekly")}
          >
            {isHi ? "इस सप्ताह" : "This Week"}
          </button>
        </div>

        <PatrikaFrame style={{ marginBottom: "1.5rem" }}>
          <form onSubmit={handleCalculate}>
            <p className="form-label" style={{ marginBottom: "0.75rem" }}>{t("form.rashi")}</p>
            {/* Symbol grid instead of a dropdown — scannable, thumb-friendly,
                and it looks like astrology rather than a form */}
            <div className="rashi-grid" role="radiogroup" aria-label={t("form.rashi")}>
              {RASHIS.map((r) => (
                <button
                  key={r.en}
                  type="button"
                  role="radio"
                  aria-checked={selectedRashi === r.en}
                  className={`rashi-tile${selectedRashi === r.en ? " active" : ""}`}
                  onClick={() => setSelectedRashi(r.en)}
                >
                  <span className="rashi-tile-glyph" aria-hidden="true">{r.glyph}</span>
                  <span className="rashi-tile-hi">{r.hi}</span>
                  <span className="rashi-tile-en">{r.en}</span>
                </button>
              ))}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%" }}>
              {loading
                ? t("form.calculating")
                : view === "weekly"
                  ? (isHi ? "इस सप्ताह का राशिफल देखें" : "Get This Week's Rashifal")
                  : (isHi ? "आज का राशिफल देखें" : "Get Today's Rashifal")}
            </button>
          </form>
        </PatrikaFrame>

        {error && <p className="form-error">{pickMessageLang(error, isHi)}</p>}

        {loading && (
          <div style={{ textAlign: "center" }}>
            <div className="spinner" />
            <p style={{ color: "var(--muted)" }}>{t("form.loading")}</p>
          </div>
        )}

        {result && texts && !loading && (
          <div ref={resultRef} className="print-area" style={{ scrollMarginTop: "90px" }}>
            <DownloadReportButton filename="AstroShivanii-Rashifal" />
          <PatrikaFrame>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem", flexWrap: "wrap", gap: "0.5rem" }}>
              <div>
                <h2 style={{ fontSize: "1.4rem", marginBottom: "0.2rem" }}>
                  {isHi ? result.rashi_hi : result.rashi_en}{" "}
                  <span className="devanagari" style={{ color: "var(--muted)", fontSize: "0.85em" }}>
                    {isHi ? result.rashi_en : result.rashi_hi}
                  </span>
                </h2>
                <span style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                  {fmtDay(forDate, isHi)} · {isHi ? "स्वामी" : "Lord"}: {isHi ? PLANET_HI[result.rashi_lord] ?? result.rashi_lord : result.rashi_lord} · {result.symbol}
                </span>
              </div>
            </div>

            <Divider />

            {DOMAINS.map(({ key, en, hi }) => {
              const text = texts[key];
              if (!text) return null;
              const stars = result.domain_stars[key];
              return (
                <div key={key} className="result-box" style={{ marginTop: "0.75rem" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.1rem 0.8rem", justifyContent: "space-between", alignItems: "center" }}>
                    <div className="result-label">{isHi ? hi : en}</div>
                    <StarRating rating={stars} label={isHi ? starLabelHi(stars) : starLabelEn(stars)} />
                  </div>
                  <p className={isHi ? "devanagari" : undefined} style={{ fontSize: "0.9rem", color: "var(--ink-light)", lineHeight: 1.6 }}>
                    {text}
                  </p>
                </div>
              );
            })}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "0.75rem", marginTop: "1rem" }}>
              <div className="result-box" style={{ margin: 0, textAlign: "center" }}>
                <div className="result-label">{isHi ? "शुभ रंग" : "Lucky Colors"}</div>
                <div className="result-value" style={{ fontSize: "0.9rem" }}>
                  {(isHi ? result.lucky.colors.map(colorHi) : result.lucky.colors).join(", ")}
                </div>
              </div>
              <div className="result-box" style={{ margin: 0, textAlign: "center" }}>
                <div className="result-label">{isHi ? "शुभ अंक" : "Lucky Number"}</div>
                <div className="result-value">{result.lucky.number}</div>
              </div>
              <div className="result-box" style={{ margin: 0, textAlign: "center" }}>
                <div className="result-label">{isHi ? "शुभ दिन" : "Lucky Day"}</div>
                <div className="result-value" style={{ fontSize: "0.9rem" }}>{isHi ? weekdayHi(result.lucky.day) : result.lucky.day}</div>
              </div>
              <div className="result-box" style={{ margin: 0, textAlign: "center" }}>
                <div className="result-label">{isHi ? "मंत्र" : "Mantra"}</div>
                <div className="result-value devanagari" style={{ fontSize: "0.9rem" }}>{result.lucky.mantra}</div>
              </div>
            </div>
            <p style={{ fontSize: "0.78rem", color: "var(--muted)", textAlign: "center", marginTop: "0.5rem" }} className={isHi ? "devanagari" : undefined}>
              {isHi
                ? <>ये चारों आज के लिए <span className="hl">मददगार ऊर्जा</span> बढ़ाने के आसान, पारंपरिक उपाय हैं — फ़ैसले इन पर टिके नहीं होने चाहिए।</>
                : <>These four are simple, traditional ways to lean into <span className="hl">today&apos;s supportive energy</span> — not things your decisions should hinge on.</>}
            </p>

            {result.auspicious_hours?.length > 0 && (
              <div className="result-box" style={{ marginTop: "0.75rem", textAlign: "center" }}>
                <div className="result-label">{isHi ? "शुभ मुहूर्त (आज)" : "Auspicious Hours (today)"}</div>
                <div style={{ fontSize: "0.9rem", color: "var(--maroon-deep)", fontWeight: 600 }}>
                  {result.auspicious_hours.join(" · ")}
                </div>
                <p className={`result-explain${isHi ? " devanagari" : ""}`}>
                  {isHi
                    ? <>इन घंटों में <span className="hl">नया काम शुरू करना</span>, ज़रूरी बातचीत या फ़ैसला लेना शुभ माना जाता है। बड़े फ़ैसलों (विवाह, गृह-प्रवेश) के लिए पूरे मुहूर्त परामर्श लें।</>
                    : <>These are windows favorable for <span className="hl">starting something new</span> — a conversation, a task, a decision. For major life events (wedding, griha-pravesh), get a proper muhurta consultation.</>}
                </p>
              </div>
            )}

            <Divider />
            <ResultCTA
              hook={{
                en: "A rashifal is for everyone born under your moon sign. Your own chart — dasha, transits, houses — tells YOUR story.",
                hi: "राशिफल आपकी राशि के सभी लोगों के लिए है। आपकी अपनी कुंडली — दशा, गोचर, भाव — आपकी कहानी कहती है।",
              }}
              waText={`Namaste Shivanii ji! I read today's ${result.rashi_en} rashifal on your website. I would like a personal reading of my own chart.`}
              reading={{ href: "/readings/ask-one-question", labelEn: "Ask Shivanii Directly ₹499", labelHi: "शिवानी जी से सीधे पूछें ₹499" }}
            />
          </PatrikaFrame>
          </div>
        )}

        {weeklyResult && !loading && (
          <div ref={resultRef} className="print-area" style={{ scrollMarginTop: "90px" }}>
            <DownloadReportButton filename="AstroShivanii-Rashifal" />
          <PatrikaFrame>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem", flexWrap: "wrap", gap: "0.5rem" }}>
              <div>
                <h2 style={{ fontSize: "1.4rem", marginBottom: "0.2rem" }}>
                  {isHi ? weeklyResult.rashi_hi : weeklyResult.rashi_en}{" "}
                  <span className="devanagari" style={{ color: "var(--muted)", fontSize: "0.85em" }}>
                    {isHi ? weeklyResult.rashi_en : weeklyResult.rashi_hi}
                  </span>
                </h2>
                <span style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                  {fmtDay(weeklyResult.week_start, isHi)} → {fmtDay(weeklyResult.week_end, isHi)}
                </span>
              </div>
            </div>

            <Divider />

            {/* day by day, each area on its own: no weekly average, "best day" or summary (those are built from the
                combined overall star; see lib/daily-data.ts) */}
            <div style={{ overflowX: "auto", marginTop: "1rem" }}>
              <table style={{ width: "100%", fontSize: "0.82rem", borderCollapse: "collapse", minWidth: "700px" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid rgba(201,154,58,0.3)" }}>
                    <th style={{ padding: "0.4rem 0.5rem" }}>{isHi ? "दिन" : "Day"}</th>
                    {DOMAINS.map(({ key, en, hi }) => (
                      <th key={key} className={isHi ? "devanagari" : undefined} style={{ padding: "0.4rem 0.5rem", textAlign: "center" }}>{isHi ? hi : en}</th>
                    ))}
                    <th style={{ padding: "0.4rem 0.5rem" }}>{isHi ? "शुभ अंक" : "Lucky #"}</th>
                  </tr>
                </thead>
                <tbody>
                  {weeklyResult.days.map((d) => (
                    <tr key={d.date} style={{ borderBottom: "1px solid rgba(201,154,58,0.12)" }}>
                      <td style={{ padding: "0.4rem 0.5rem", fontWeight: 600 }}>{isHi ? weekdayHi(d.weekday) : d.weekday}<br /><span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{fmtDay(d.date, isHi)}</span></td>
                      {DOMAINS.map(({ key }) => {
                        const n = d.domain_stars[key];
                        return (
                          <td key={key} style={{ padding: "0.4rem 0.5rem", textAlign: "center" }}>
                            <div style={{ display: "flex", justifyContent: "center" }}>
                              <StarRating rating={n} label={isHi ? starLabelHi(n) : starLabelEn(n)} stacked />
                            </div>
                          </td>
                        );
                      })}
                      <td style={{ padding: "0.4rem 0.5rem" }}>{d.lucky_number}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="scroll-hint">{isHi ? "← ज़्यादा देखने के लिए स्वाइप करें →" : "← Swipe to see more →"}</p>

            <Divider />
            <ResultCTA
              hook={{
                en: "A weekly rashifal is for everyone born under your moon sign. Your own chart — dasha, transits, houses — tells YOUR story.",
                hi: "साप्ताहिक राशिफल आपकी राशि के सभी लोगों के लिए है। आपकी अपनी कुंडली आपकी कहानी कहती है।",
              }}
              waText={`Namaste Shivanii ji! I read this week's ${weeklyResult.rashi_en} rashifal on your website. I would like a personal reading of my own chart.`}
              reading={{ href: "/readings/ask-one-question", labelEn: "Ask Shivanii Directly ₹499", labelHi: "शिवानी जी से सीधे पूछें ₹499" }}
            />
          </PatrikaFrame>
          </div>
        )}
      </div>
    </section>
  );
}
