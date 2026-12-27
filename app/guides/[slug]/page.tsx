import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide } from "@/lib/guides";
import AskShivanii from "@/components/AskShivanii";
import Breadcrumbs from "@/components/Breadcrumbs";
import Divider from "@/components/Divider";
import Icon from "@/components/Icon";
import { MONTHS_HI } from "@/lib/hi-date";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroshivanii.com";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  // guides written in Hindi get a Hindi-first title/description (see Guide.hi in lib/guides.ts)
  const title = guide.hi?.metaTitle ?? guide.title;
  const description = guide.hi?.metaDescription ?? guide.description;
  return {
    title,
    description,
    alternates: { canonical: `/guides/${guide.slug}/` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/guides/${guide.slug}/`,
      // Page-level openGraph replaces the layout's wholesale in Next.js (no
      // deep merge), so images must be repeated here — see app/page.tsx.
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Astrologer Shivanii — Personal Vedic Astrology Readings" }],
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.hi?.h1 ?? guide.title,
    description: guide.hi?.metaDescription ?? guide.description,
    dateModified: guide.updated,
    inLanguage: guide.hi ? "hi-IN" : "en-IN",
    author: {
      "@type": "Person",
      name: "Shivanii",
      url: `${SITE_URL}/about/`,
    },
    publisher: { "@type": "Organization", name: "Astrologer Shivanii", url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}/`,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const related = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <section className="section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="container" style={{ maxWidth: "760px" }}>
        <Breadcrumbs
          crumbs={[
            { name: "Home", href: "/" },
            { name: "Guides", nameHi: "गाइड", href: "/guides" },
            { name: guide.hi?.h1 ?? guide.title },
          ]}
        />

        <article className="guide-article">
          <header style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div className="contact-icon" style={{ marginBottom: "0.75rem" }}>
              <Icon name={guide.icon} size={26} />
            </div>
            {guide.hi ? (
              <>
                {/* Hindi-body guide: the Hindi question is the H1, the English title is the subtitle */}
                <h1 className="devanagari" style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginBottom: "0.5rem" }}>
                  {guide.hi.h1}
                </h1>
                <p style={{ color: "var(--muted)", fontSize: "1.05rem", marginBottom: "0.75rem" }}>
                  {guide.title}
                </p>
              </>
            ) : (
              <>
                <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", marginBottom: "0.5rem" }}>
                  {guide.title}
                </h1>
                <p className="devanagari" style={{ color: "var(--muted)", fontSize: "1.05rem", marginBottom: "0.75rem" }}>
                  {guide.titleHi}
                </p>
              </>
            )}
            <p className="guide-card-meta">
              {guide.hi ? (
                <>{guide.readMins} मिनट में पढ़ें · {MONTHS_HI[Number(guide.updated.slice(5, 7)) - 1]} {guide.updated.slice(0, 4)}</>
              ) : (
                <>
                  {guide.readMins} min read · Updated{" "}
                  {new Date(guide.updated).toLocaleDateString("en-IN", { year: "numeric", month: "long" })}
                </>
              )}
            </p>
          </header>

          {guide.intro.map((p, i) => (
            <p key={i} className="guide-p guide-intro">{p}</p>
          ))}

          {guide.sections.map((s) => (
            <div key={s.h}>
              <h2 className="guide-h2">{s.h}</h2>
              {s.p.map((p, i) => (
                <p key={i} className="guide-p">{p}</p>
              ))}
              {s.list && (
                <ul className="guide-list">
                  {s.list.map((li, i) => (
                    <li key={i}>{li}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {/* Mini FAQ */}
          <h2 className="guide-h2">{guide.hi ? "आम सवाल" : "Common questions"}</h2>
          <div className="faq-list" style={{ marginBottom: "2rem" }}>
            {guide.faq.map((f, i) => (
              <details key={i} className="faq-item">
                <summary className="faq-q">
                  <span>{f.q}</span>
                  <span className="faq-chevron" aria-hidden="true">›</span>
                </summary>
                <div className="faq-a">{f.a}</div>
              </details>
            ))}
          </div>

          {/* CTA */}
          {guide.tryTool && (
            <p style={{ textAlign: "center", margin: "0 0 1.5rem" }}>
              <Link href={guide.tryTool.href} className="btn btn-secondary">{guide.tryTool.label}</Link>
            </p>
          )}
          <AskShivanii
            hindiOnly={Boolean(guide.hi)}
            hi="यह तो सामान्य बात हुई। अपनी कुंडली की बात पूछनी है?"
            en="That was the theory. Want to ask about your own chart?"
            topic={guide.hi?.h1 ?? guide.titleHi}
          />

          <Divider symbol="ॐ" />

          {/* Related guides */}
          <h2 className="guide-h2" style={{ textAlign: "center" }}>{guide.hi ? "और पढ़ें" : "Keep reading"}</h2>
          <div className="guide-grid" style={{ marginTop: "1rem" }}>
            {related.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="guide-card">
                <div className="guide-card-icon">
                  <Icon name={g.icon} size={20} />
                </div>
                <div>
                  <h3 className="guide-card-title">{guide.hi ? g.titleHi : g.title}</h3>
                  <span className="guide-card-meta">{guide.hi ? `${g.readMins} मिनट में पढ़ें` : `${g.readMins} min read`}</span>
                </div>
              </Link>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
