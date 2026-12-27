import type { Metadata } from "next";
import Link from "next/link";
import { READINGS, readingName, readingDesc, readingBestFor } from "@/lib/readings";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import Icon from "@/components/Icon";
import Lang from "@/components/Lang";

export const metadata: Metadata = {
  title: "ऑनलाइन ज्योतिष परामर्श ₹499 से — Online Astrology Consultation",
  description:
    "ज्योतिषी शिवानी से परामर्श: एक सवाल का जवाब, कुंडली रिपोर्ट, गुण मिलान, करियर और धन, वर्षफल या फ़ोन पर बात। पूरा दाम पहले से लिखा है, मिनट के हिसाब से पैसे नहीं लगते।",
  alternates: { canonical: "/readings/" },
};

/** At most `max` characters, cut between two words and not after a comma or a dash. */
function short(text: string, max = 130): string {
  return text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[\s,;:—–-]+$/, "")}…`;
}

export default function ReadingsPage() {
  return (
    <section className="section">
      <div className="container">
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "Readings", nameHi: "परामर्श" }]} />

        <h1 className="section-heading"><Lang hi="परामर्श और मूल्य" en="Readings & Pricing" /></h1>
        <p className="section-heading-hi devanagari"><Lang hi="हर कुंडली शिवानी जी स्वयं देखती हैं" en="परामर्श और मूल्य" /></p>
        <p style={{ textAlign: "center", color: "var(--muted)", maxWidth: "600px", margin: "0 auto 1rem" }}>
          <Lang
            hi="आपकी अपनी कुंडली और आपके अपने सवालों के लिए। एक तय मूल्य, कोई छिपा शुल्क नहीं, हर मिनट का मीटर नहीं।"
            en="Made for your own chart and your own questions. Shivanii looks at every chart herself. Flat pricing, no hidden fees, no per-minute meters."
          />
        </p>
        <p style={{ textAlign: "center", color: "var(--maroon)", fontWeight: 600, fontSize: "0.95rem", maxWidth: "620px", margin: "0 auto 3rem" }}>
          <Lang hi="₹499 से शुरू। उत्तर सीधे आपके WhatsApp पर।" en="From ₹499. The answer comes straight to your WhatsApp." />
        </p>

        <div className="grid-3">
          {READINGS.map((r, i) => {
            const inBoth = (f: (slug: string, lang: "en" | "hi") => string) => ({ hi: f(r.slug, "hi"), en: f(r.slug, "en") });
            const name = inBoth(readingName);
            const desc = inBoth((slug, lang) => short(readingDesc(slug, lang)));
            return (
              <Reveal key={r.slug} delay={i * 55}>
                <div className="service-card" style={{ display: "flex", flexDirection: "column", position: "relative", height: "100%" }}>
                  <div className="service-card-icon">
                    <Icon name={r.icon} size={24} />
                  </div>
                  <div className="service-card-title">
                    <Link href={`/readings/${r.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                      <Lang {...name} />
                    </Link>
                  </div>
                  <div className="service-card-title-hi devanagari"><Lang hi={name.en} en={name.hi} /></div>
                  <p className="service-card-desc" style={{ flex: 1 }}>
                    <Lang {...desc} />
                  </p>
                  <div className="best-for" style={{ marginBottom: "0.5rem" }}>
                    <strong>✓ <Lang hi="किसके लिए सही:" en="Best for:" /></strong>
                    <span><Lang {...inBoth(readingBestFor)} /></span>
                  </div>
                  {r.durationMin && (
                    <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: "0.25rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <Icon name="clock" size={13} /> {r.durationMin} <Lang hi="मिनट, सीधी बातचीत" en="minutes, live" />
                    </p>
                  )}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                    <span className="service-card-price">₹{r.priceINR.toLocaleString("en-IN")}</span>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <Link href={`/readings/${r.slug}`} className="btn btn-ghost btn-sm">
                        <Lang hi="विस्तार से" en="Details" />
                      </Link>
                      <Link href={`/book?reading=${r.slug}`} className="btn btn-secondary btn-sm">
                        <Lang hi="अभी बुक करें" en="Book Now" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <div className="faq-cta" style={{ marginTop: "3rem" }}>
            <p style={{ color: "var(--ink-light)", marginBottom: "1rem" }}>
              <Lang
                hi="तय नहीं कर पा रहे कि कौन-सा परामर्श आपके लिए सही है? पहले 10 मिनट की मुफ़्त परिचय कॉल कर लें।"
                en="Not sure which reading is right for you? Start with a free 10-minute discovery call."
              />
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/contact" className="btn btn-ghost"><Lang hi="मुफ़्त कॉल का समय लें" en="Book Free Discovery Call" /></Link>
              <Link href="/faq" className="btn btn-ghost"><Lang hi="आम सवाल पढ़ें" en="Read the FAQ" /></Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
