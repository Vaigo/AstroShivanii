"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import PatrikaFrame from "@/components/PatrikaFrame";
import Divider from "@/components/Divider";
import Breadcrumbs from "@/components/Breadcrumbs";
import Icon from "@/components/Icon";
import GoogleReviews from "@/components/GoogleReviews";
import { waLink } from "@/lib/config";
import { EXPERIENCE, MONEY_BACK } from "@/lib/trust";
import type { Reading } from "@/lib/readings";
import { readingName, readingDesc, readingBestFor } from "@/lib/readings";

interface Props {
  reading: Reading;
}

export default function ReadingDetail({ reading }: Props) {
  const { lang } = useI18n();
  const isHi = lang === "hi";
  const name = readingName(reading.slug, lang);
  const desc = readingDesc(reading.slug, lang);
  const bestFor = readingBestFor(reading.slug, lang);
  const nameHi = readingName(reading.slug, "hi");

  // Ask Shivanii Directly is answered within a day, the written readings within two.
  const isAsk = reading.slug === "ask-one-question";
  // The kundli report is written by our software from the chart and approved by Shivanii; everything else she writes or says herself.
  const isReport = reading.slug === "birth-chart";
  const isLive = reading.slug === "live-consultation";

  const steps = isReport
    ? (isHi
      ? ["बुक करें और जन्म की डिटेल भेजें", "रिपोर्ट बनती है और शिवानी जी उसे जांचती हैं", "48 घंटे में रिपोर्ट पाएं + 1 फ्री फ़ॉलो-अप"]
      : ["Book & share your birth details", "The report is made and Shivanii checks it", "Receive it within 48 hours + 1 free follow-up"])
    : isLive
    ? (isHi
      ? ["बुक करें और जन्म की डिटेल भेजें", "WhatsApp पर समय तय होता है", "30 मिनट सीधी बात + 1 फ्री फ़ॉलो-अप"]
      : ["Book & share your birth details", "A time is fixed on WhatsApp", "A direct 30-minute talk + 1 free follow-up"])
    : isHi
    ? ["बुक करें और जन्म की डिटेल भेजें", "शिवानी ख़ुद आपकी कुंडली पढ़ती हैं", isAsk ? "24 घंटे में जवाब पाएं + 1 फ्री फ़ॉलो-अप" : "48 घंटे में परामर्श पाएं + 1 फ्री फ़ॉलो-अप"]
    : ["Book & share your birth details", "Shivanii personally reads your chart", isAsk ? "Get her answer within 24 hours + 1 free follow-up" : "Receive it within 48 hours + 1 free follow-up"];

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "760px" }}>
        <Breadcrumbs
          crumbs={[
            { name: "Home", href: "/" },
            { name: "Readings", nameHi: "परामर्श", href: "/readings" },
            { name },
          ]}
        />

        <PatrikaFrame>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            {isReport ? (
              <div
                className="contact-icon"
                style={{ width: "72px", height: "72px", marginBottom: "1rem" }}
              >
                <Icon name={reading.icon} size={34} />
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src="/shivanii-profile-240.webp" alt={isHi ? "ज्योतिषी शिवानी" : "Astrologer Shivanii"} width={104} height={104} className="soft-cta-face" />
            )}
            <h1 style={{ marginBottom: "0.35rem" }}>{name}</h1>
            {lang === "en" && (
              <p className="devanagari" style={{ color: "var(--muted)", fontSize: "1rem" }}>{nameHi}</p>
            )}
            {!isReport && (
              <p style={{ color: "var(--ink-light)", fontSize: "1rem", marginTop: "0.4rem" }}>
                {isLive
                  ? (isHi ? "ज्योतिषी शिवानी जी से सीधी बातचीत" : "A direct talk with Astrologer Shivanii")
                  : (isHi ? "ज्योतिषी शिवानी जी ख़ुद जवाब देती हैं" : "Answered by Astrologer Shivanii herself")}
                <span style={{ display: "block", fontSize: "0.92rem", color: "var(--muted)" }}>{isHi ? EXPERIENCE.hi : EXPERIENCE.en}</span>
              </p>
            )}
            <div style={{ marginTop: "1rem", display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              <span className="service-card-price">₹{reading.priceINR.toLocaleString("en-IN")}</span>
              {reading.durationMin && (
                <span style={{ color: "var(--muted)", fontSize: "0.9rem", display: "flex", alignItems: "center" }}>
                  {reading.durationMin} {isHi ? "मिनट" : "min"}
                </span>
              )}
            </div>
          </div>

          <Divider />

          <p style={{ color: "var(--ink-light)", lineHeight: 1.8, fontSize: "1rem", marginBottom: "1.25rem" }}>
            {desc}
          </p>

          {bestFor && (
            <div className="best-for" style={{ marginBottom: "2rem" }}>
              <strong>✓ {isHi ? "किसके लिए सही:" : "Best for:"}</strong>
              <span>{bestFor}</span>
            </div>
          )}

          <div style={{ background: "rgba(201,154,58,0.08)", border: "1px solid var(--gold)", borderRadius: "2px", padding: "1.25rem", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "1rem", marginBottom: "0.75rem", color: "var(--maroon-deep)" }}>
              {isHi ? "आपको क्या मिलेगा" : "What you'll receive"}
            </h3>
            <ul style={{ paddingLeft: "1.2rem", color: "var(--ink-light)", fontSize: "0.9rem", lineHeight: 1.8 }}>
              {isReport ? (
                <>
                  <li>{isHi ? "आपकी जन्म कुंडली की डिटेल्ड PDF रिपोर्ट, हिंदी में" : "A detailed PDF report of your birth chart, in Hindi"}</li>
                  <li>{isHi ? "Astro Shivanii AI की मदद से लिखी जाती है। शिवानी जी ख़ुद जांचती हैं, तभी आपको मिलती है" : "Written with the help of Astro Shivanii AI. It reaches you only after Shivanii has checked it herself"}</li>
                </>
              ) : (
                <li>{isHi ? "शिवानी जी ख़ुद आपकी कुंडली देखती हैं, कोई टेम्पलेट नहीं" : "Shivanii studies your chart herself, not a template"}</li>
              )}
              {isReport ? (
                <li>{isHi ? "आपके अकाउंट में डाउनलोड। तैयार होते ही ईमेल और WhatsApp पर मैसेज" : "A download in your account. We tell you by email and on WhatsApp when it is ready"}</li>
              ) : isLive ? null : isAsk ? (
                <>
                  <li>{isHi ? "WhatsApp पर लिखित जवाब, 24 घंटे में" : "A written answer on WhatsApp within 24 hours"}</li>
                  <li><strong>{isHi ? MONEY_BACK.hi : MONEY_BACK.en}</strong></li>
                </>
              ) : (
                <li>{isHi ? "लिखित परामर्श 48 घंटे में (शिवानी जी से सीधे पूछें — 24 घंटे में)" : "Written reading delivered within 48 hours (24 hours for Ask Shivanii Directly)"}</li>
              )}
              <li>{isHi ? "WhatsApp पर एक फ़ॉलो-अप सवाल शामिल" : "One follow-up question via WhatsApp included"}</li>
              {isLive && (
                <li>{isHi ? "बुकिंग के बाद Zoom / फ़ोन कॉल लिंक" : "Zoom / phone call link sent after booking confirmation"}</li>
              )}
              {reading.slug === "annual-forecast" && (
                <li>{isHi ? "सभी मुख्य जीवन क्षेत्रों के मासिक हाइलाइट" : "Month-by-month highlights for all major life areas"}</li>
              )}
              {reading.slug === "lal-kitab-remedies" && (
                <li>{isHi ? "ख़ास, किफ़ायती उपाय — सामान्य सलाह नहीं" : "Specific, affordable remedies — not generic advice"}</li>
              )}
            </ul>
          </div>

          <GoogleReviews inline />

          {/* What happens after booking — plain 3 steps */}
          <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
            {steps.map((s, i) => (
              <span
                key={i}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.78rem",
                  color: "var(--muted)",
                  background: "rgba(255,255,255,0.5)",
                  border: "1px solid rgba(201,154,58,0.3)",
                  borderRadius: "99px",
                  padding: "0.3rem 0.8rem",
                }}
              >
                <strong style={{ color: "var(--saffron)" }}>{i + 1}.</strong> {s}
              </span>
            ))}
          </div>

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href={`/book?reading=${reading.slug}`} className="btn btn-primary btn-lg">
              {isHi ? "अभी बुक करें" : "Book Now"} — ₹{reading.priceINR.toLocaleString("en-IN")}
            </Link>
            <a
              href={waLink(isHi
                ? `नमस्ते शिवानी जी! मैंने आपकी वेबसाइट पर "${name}" देखा। मुझे पहले 10 मिनट की मुफ़्त बात करनी है।`
                : `Namaste Shivanii ji! I saw "${name}" on your website. I would like the free 10-minute talk first.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              {isHi ? "पहले 10 मिनट मुफ़्त बात करें" : "Talk free for 10 minutes first"}
            </a>
          </div>

          <p style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--muted)", marginTop: "1rem" }}>
            {isAsk && <strong style={{ display: "block", color: "var(--maroon-deep)", fontSize: "0.92rem", marginBottom: "0.3rem" }}>{isHi ? MONEY_BACK.hi : MONEY_BACK.en}</strong>}
            {isHi
              ? "सुरक्षित ऑनलाइन पेमेंट।"
              : "Secure online payment."}
          </p>
        </PatrikaFrame>

        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <Link href="/readings" style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
            ← {isHi ? "सभी परामर्श देखें" : "Back to all readings"}
          </Link>
        </div>
      </div>
    </section>
  );
}
