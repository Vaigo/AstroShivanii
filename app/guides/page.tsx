import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import Breadcrumbs from "@/components/Breadcrumbs";
import Icon from "@/components/Icon";
import Lang from "@/components/Lang";

export const metadata: Metadata = {
  title: "ज्योतिष सीखें: कुंडली, गुण मिलान, साढ़े साती — Guides in Hindi",
  description:
    "सरल हिंदी में: कुंडली क्या बताती है, 36 गुण कैसे गिने जाते हैं, साढ़े साती और मंगल दोष का सच, और अंक ज्योतिष की शुरुआत। Plain guides to Vedic astrology.",
  alternates: { canonical: "/guides/" },
};

export default function GuidesPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "900px" }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "Guides" }]} />

        <h1 className="section-heading"><Lang hi="सरल भाषा में ज्योतिष" en="Vedic Astrology Guides" /></h1>
        <p className="section-heading-hi devanagari"><Lang hi="बिना डर, बिना शब्दजाल" en="सरल भाषा में ज्योतिष" /></p>
        <p style={{ textAlign: "center", color: "var(--muted)", margin: "0 auto 2.5rem", maxWidth: "620px", fontSize: "0.95rem" }}>
          <Lang
            hi="पुराने ग्रंथ सच में क्या कहते हैं, ऐप कहां ग़लत बताते हैं, और कहीं भी डर दिखाकर बेचना नहीं।"
            en="Honest, jargon-free explanations — what the classics actually say, what apps get wrong, and no fear-selling anywhere."
          />
        </p>

        <div className="guide-grid">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="guide-card">
              <div className="guide-card-icon">
                <Icon name={g.icon} size={20} />
              </div>
              <div>
                <h2 className="guide-card-title"><Lang hi={g.titleHi} en={g.title} /></h2>
                <p className="guide-card-desc">{g.description}</p>
                <span className="guide-card-meta">
                  <Lang hi={`${g.readMins} मिनट में पढ़ें`} en={<>{g.readMins} min read · <span className="devanagari">{g.titleHi}</span></>} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="faq-cta">
          <p style={{ color: "var(--muted)", marginBottom: "1rem", fontSize: "0.95rem" }}>
            <Lang hi="अपनी कुंडली के बारे में जानना है?" en="Prefer answers about your own chart?" />
          </p>
          <Link href="/book" className="btn btn-primary"><Lang hi="व्यक्तिगत परामर्श बुक करें" en="Book a Personal Reading" /></Link>
        </div>
      </div>
    </section>
  );
}
