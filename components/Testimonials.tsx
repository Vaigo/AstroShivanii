"use client";

import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

/* REAL testimonials only — this section renders NOTHING until real client
   words (with permission) are added to TESTIMONIALS below. Fabricated quotes
   violate the site's core honesty rule and must never ship.
   Keep first names + city only; never publish birth details. */
const TESTIMONIALS: Array<{
  text: { en: string; hi: string };
  name: string;
  place: { en: string; hi: string };
  reading: { en: string; hi: string };
}> = [];

export default function Testimonials() {
  const { lang } = useI18n();
  const isHi = lang === "hi";

  // No real client quotes yet — render nothing rather than fabricated ones.
  if (TESTIMONIALS.length === 0) return null;

  return (
    <section className="section" style={{ background: "rgba(81,19,32,0.04)" }}>
      <div className="container">
        <Reveal>
          <h2 className="section-heading">
            {isHi ? "लोग क्या कहते हैं" : "What People Say"}
          </h2>
          <p className="section-heading-hi devanagari">
            {isHi ? "In their own words" : "ग्राहकों के शब्द"}
          </p>
        </Reveal>

        <div className="testimonial-grid">
          {TESTIMONIALS.map((tm, i) => (
            <Reveal key={tm.name} delay={i * 80}>
              <figure className="testimonial-card">
                <div className="testimonial-quote" aria-hidden="true">&quot;</div>
                <blockquote>{isHi ? tm.text.hi : tm.text.en}</blockquote>
                <figcaption>
                  <span className="testimonial-name">{tm.name}</span>
                  <span className="testimonial-meta">
                    {isHi ? tm.place.hi : tm.place.en} · {isHi ? tm.reading.hi : tm.reading.en}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
