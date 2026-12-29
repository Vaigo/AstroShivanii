"use client";

import Link from "next/link";
import { EXPERIENCE } from "@/lib/trust";
import { useI18n } from "@/lib/i18n";
import PatrikaFrame from "@/components/PatrikaFrame";
import Divider from "@/components/Divider";
import Icon, { IconName } from "@/components/Icon";

export default function AboutPage() {
  const { t, lang } = useI18n();

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "800px" }}>
        <h1 className="section-heading">{t("about.heading")}</h1>
        <p className="section-heading-hi devanagari">{t("about.headingHi")}</p>

        <PatrikaFrame>
          <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start", marginBottom: "2rem", flexWrap: "wrap" }}>
            {/* Pre-sized WebP (180 CSS px, 1x–3x) instead of the 1 MB 1080 px PNG */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/shivanii-profile-360.webp"
              srcSet="/shivanii-profile-240.webp 240w, /shivanii-profile-360.webp 360w, /shivanii-profile-540.webp 540w"
              sizes="180px"
              alt="Shivanii — ज्योतिषाचार्य शिवानी"
              width={180}
              height={180}
              style={{
                width: "180px",
                height: "180px",
                borderRadius: "50%",
                flexShrink: 0,
                boxShadow: "var(--shadow-card)",
                objectFit: "cover",
              }}
            />
            <div style={{ flex: 1, minWidth: "220px" }}>
              <h2 style={{ marginBottom: "0.3rem", fontSize: "1.6rem" }}>Shivanii</h2>
            <p className="devanagari" style={{ margin: "0 0 0.6rem", fontSize: "0.85rem", color: "var(--muted)" }}>
              Astrologer Shivanii · ज्योतिषाचार्य शिवानी · (also written &ldquo;Astrologer Shivani&rdquo;)
            </p>
              <p className="devanagari" style={{ color: "var(--muted)", marginBottom: "1rem" }}>ज्योतिषाचार्य शिवानी</p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {([
                  ["sparkle", lang === "hi" ? "प्रमाणित ज्योतिषी" : "Certified Astrologer"],
                  ["compass", lang === "hi" ? "भारत" : "India"],
                  ["globe", lang === "hi" ? "हिंदी" : "Hindi"],
                  ["calendar", lang === "hi" ? EXPERIENCE.hi : EXPERIENCE.en],
                ] as Array<[IconName, string]>).map(([icon, text]) => (
                  <p key={text} style={{ color: "var(--ink-light)", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ color: "var(--gold)", display: "flex" }}><Icon name={icon} size={16} /></span>
                    {text}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <Divider symbol="ॐ" />

          {/* Story placeholder */}
          <div style={{ marginBottom: "2rem" }}>
            <h3 style={{ marginBottom: "0.75rem" }}>{lang === "hi" ? "उनकी सोच" : "Her Approach"}</h3>
            <div style={{ padding: "1.5rem", background: "rgba(201,154,58,0.06)", border: "1px solid rgba(201,154,58,0.3)", borderRadius: "2px" }}>
              {lang === "hi" ? (
                <>
                  <p className="devanagari" style={{ marginBottom: "0.9rem", color: "var(--ink-light)" }}>
                    शिवानी जी का तरीक़ा शास्त्रीय सिद्धांतों पर आधारित है, शॉर्टकट्स पर नहीं। हर परामर्श एक असली
                    जन्म-कुंडली से शुरू होता है — सही जन्म-समय, सही अयनांश और सवाल के अनुसार सही वर्ग-कुंडली का पूरा ध्यान
                    रखते हुए। वे ज्योतिष को क्लैरिटी का एक माध्यम मानती हैं, फ़ैसला नहीं — जो आपकी प्रवृत्तियों और समय को
                    समझने में मदद करे, न कि आपके अपने विवेक की जगह ले।
                  </p>
                  <p className="devanagari" style={{ color: "var(--ink-light)" }}>
                    हर ग्राहक के लिए उनकी एक ही अपेक्षा है — एक ईमानदार जवाब, इतनी सरलता से समझाया गया कि वह वाकई समझ
                    आए, बिना किसी डर-आधारित उपाय या अनचाही रिपोर्ट में उलझाए। अगर कुंडली में कोई मुश्किल समय दिखे, तो वे
                    इसे साफ़-साफ़ बताती हैं — साथ ही यह भी, कि असल में क्या मददगार हो सकता है।
                  </p>
                </>
              ) : (
                <>
                  <p style={{ marginBottom: "0.9rem", color: "var(--ink-light)" }}>
                    Shivanii&apos;s approach to Vedic astrology is rooted in classical technique, not shortcuts.
                    Every reading starts with a real birth chart, computed with careful attention to the
                    details that are easy to skip — the exact birth time, the correct ayanamsa, the right
                    divisional chart for the question being asked. She treats astrology as a tool for
                    clarity, not a verdict — something that helps you understand tendencies and timing, not
                    a substitute for your own judgment.
                  </p>
                  <p style={{ color: "var(--ink-light)" }}>
                    What she wants every client to walk away with is simple: an honest answer, explained in
                    a way that actually makes sense, without being talked into fear-driven remedies or
                    reports you didn&apos;t ask for. If a chart shows a difficult period, she&apos;ll tell
                    you so plainly — along with what, if anything, can genuinely help.
                  </p>
                </>
              )}
            </div>
          </div>

          <h3 style={{ marginBottom: "0.75rem" }}>{lang === "hi" ? "काम करने का तरीका" : "Approach & Values"}</h3>
          <div className="grid-2" style={{ marginBottom: "2rem" }}>
            {((lang === "hi" ? [
              { icon: "user", title: "सिर्फ़ आपके लिए", desc: "हर कुंडली नए सिरे से, सिर्फ़ आपके लिए पढ़ी जाती है। कोई कॉपी-पेस्ट नहीं, कोई पुरानी रिपोर्ट नहीं।" },
              { icon: "eye", title: "साफ़ बात", desc: "ज्योतिष क्या बता सकता है और क्या नहीं, यह ईमानदारी से कहा जाता है, भरोसे के लेवल के साथ।" },
              { icon: "lock", title: "आपकी जानकारी सुरक्षित", desc: "आपकी जन्म की डिटेल सिर्फ़ आपकी कुंडली पढ़ने के लिए है। वह न बेचा जाता है, न किसी को दिया जाता है।" },
              { icon: "diya", title: "हिंदी सबसे पहले", desc: "वैदिक ज्योतिष की मुश्किल बातें भी आसान हिंदी में समझाई जाती हैं।" },
            ] : [
              { icon: "user", title: "Personal, not templated", desc: "Every chart is read fresh, for you alone. No copy-paste, no recycled reports." },
              { icon: "eye", title: "Transparent predictions", desc: "Honest about what astrology can and can't say. Confidence levels included." },
              { icon: "lock", title: "Privacy first", desc: "Your birth details are used only to read your chart and never shared or sold." },
              { icon: "diya", title: "Hindi-first", desc: "Comfortable explaining complex Vedic concepts in Hindi, the way it should be." },
            ]) as Array<{ icon: IconName; title: string; desc: string }>).map((v) => (
              <div key={v.title} style={{ padding: "1rem", background: "rgba(201,154,58,0.06)", border: "1px solid rgba(201,154,58,0.3)", borderRadius: "2px" }}>
                <div style={{ color: "var(--maroon)", marginBottom: "0.4rem" }}>
                  <Icon name={v.icon} size={22} />
                </div>
                <strong style={{ fontSize: "0.95rem", color: "var(--maroon-deep)" }}>{v.title}</strong>
                <p style={{ fontSize: "0.85rem", color: "var(--ink-light)", marginTop: "0.25rem" }}>{v.desc}</p>
              </div>
            ))}
          </div>

          <Divider />

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/book" className="btn btn-primary">
              {t("nav.book")}
            </Link>
            <Link href="/contact" className="btn btn-ghost">
              {lang === "hi" ? "WhatsApp / कॉन्टैक्ट" : "WhatsApp / Contact"}
            </Link>
          </div>
        </PatrikaFrame>
      </div>
    </section>
  );
}
