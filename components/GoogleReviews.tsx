"use client";

import { useI18n } from "@/lib/i18n";
import { GOOGLE_PROFILE, GOOGLE_REVIEWS } from "@/lib/reviews";

function Stars({ n }: { n: number }) {
  return (
    <span className="greview-stars" role="img" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden="true" style={{ opacity: i < Math.round(n) ? 1 : 0.25 }}>★</span>
      ))}
    </span>
  );
}

function GoogleG({ size }: { size: number }) {
  return (
    <svg className="greview-g" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

const AVATARS = ["#7b1fa2", "#00796b", "#c2185b", "#1967d2", "#e65100", "#33691e"];

/** Google reviews: on the home page, and `inline` inside the page of a reading.
 *  The cards look as Google shows a review; every word in them is from Google (lib/reviews.ts).
 *  Renders nothing while that list is empty: never an empty or invented section. */
export default function GoogleReviews({ inline = false }: { inline?: boolean }) {
  const { lang } = useI18n();
  const isHi = lang === "hi";

  if (GOOGLE_REVIEWS.length === 0) return null;

  return (
    <section
      className={inline ? "greview-inline" : "section"}
      style={inline ? undefined : { paddingTop: "2.5rem", paddingBottom: "2.5rem", background: "rgba(81,19,32,0.04)" }}
    >
      <div className={inline ? undefined : "container"}>
        {inline ? (
          <h3 className="greview-title">{isHi ? "लोग क्या कहते हैं" : "What people say"}</h3>
        ) : (
          <h2 className="greview-title">{isHi ? "लोग क्या कहते हैं" : "What people say"}</h2>
        )}
        <div className="greview-head">
          <GoogleG size={26} />
          <span className="greview-score">{GOOGLE_PROFILE.average.toFixed(1)}</span>
          <Stars n={GOOGLE_PROFILE.average} />
          <a href={GOOGLE_PROFILE.url} target="_blank" rel="noopener noreferrer" className="greview-link">
            {isHi ? "Google पर सारे रिव्यू →" : "All reviews on Google →"}
          </a>
        </div>

        <div className="greview-row">
          {GOOGLE_REVIEWS.slice(0, inline ? 4 : 6).map((r, i) => (
            <figure key={r.name} className="greview-card">
              <figcaption className="greview-top">
                <span className="greview-avatar" style={{ background: AVATARS[i % AVATARS.length] }} aria-hidden="true">
                  {r.name.charAt(0).toUpperCase()}
                </span>
                <span className="greview-who">
                  <span className="greview-name">{r.name}</span>
                  {r.by && <span className="greview-by">{r.by}</span>}
                </span>
                <GoogleG size={18} />
              </figcaption>
              <div className="greview-rate">
                <Stars n={r.rating} />
                {r.date && <span className="greview-date">{r.date}</span>}
              </div>
              <blockquote className="greview-text">{r.text}</blockquote>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
