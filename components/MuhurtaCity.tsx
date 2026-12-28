"use client";

import { useRef, useState, type ReactNode } from "react";
import { fetchMuhurtaDays } from "@/lib/api/endpoints";
import { istIsoNow } from "@/lib/hi-date";
import { daysHi, openDates, type ClosedSpan, type FinderDate } from "@/lib/muhurta-days";
import { SEO_CITIES } from "@/lib/seo-cities";
import { useKept } from "@/lib/useKept";
import { MuhurtaCalendar, MuhurtaTable } from "./MuhurtaList";

/** The good days and hours of the visitor's own city. The list is computed for Delhi when the site is built (`children`),
 *  but the hours follow sunrise: in Guwahati they come up to an hour earlier, in Mumbai half an hour later, and about one
 *  day in ten differs between Delhi and the east. Another city is asked from the finder for the same stretch
 *  (`from`..`to`, 60 days at most). `month`: the stretch is this one month, shown as a calendar too. */
export default function MuhurtaCity({ purpose, from, to, closed, month, children }: {
  purpose: string; from: string; to: string; closed: ClosedSpan[]; month?: { year: number; month: number }; children: ReactNode;
}) {
  const [got, setGot] = useKept<{ slug: string; rows: FinderDate[] | null } | null>(`city ${purpose} ${from}`, null);
  const [slug, setSlug] = useState(got?.slug ?? "delhi");
  const city = SEO_CITIES.find((c) => c.slug === slug)!;
  const last = useRef(slug);   // the city chosen last: a slow answer for an earlier one is dropped

  async function pick(next: string) {
    setSlug(next);
    last.current = next;
    if (next === "delhi") { setGot(null); return; }
    const c = SEO_CITIES.find((x) => x.slug === next)!, today = istIsoNow();
    const rows = await fetchMuhurtaDays(purpose, from < today ? today : from, to, c.lat, c.lon, c.tz)
      .then((d) => openDates(d.auspicious_times ?? [], closed), () => null);
    if (last.current === next) setGot({ slug: next, rows });
  }

  const mine = got?.slug === slug ? got : null;
  return (
    <div className="mu-city">
      <label>
        आपका शहर:{" "}
        <select value={slug} onChange={(e) => pick(e.target.value)}>
          {SEO_CITIES.map((c) => <option key={c.slug} value={c.slug}>{c.hi}</option>)}
        </select>
      </label>
      {slug === "delhi" ? children : (
        <div aria-live="polite">
          {!mine ? <p className="mu-note">{city.hi} का समय निकल रहा है…</p>
            : mine.rows === null ? <p className="mu-note">{city.hi} का समय अभी नहीं मिला। थोड़ी देर बाद फिर चुनें।</p>
            : mine.rows.length === 0 ? <p className="mu-note">{city.hi} में इन दिनों कोई शुभ समय नहीं है।</p>
            : (
              <>
                {month && <p className="mu-city-days">{city.hi} में शुभ दिन: <strong>{daysHi(mine.rows)}</strong></p>}
                {month && <MuhurtaCalendar {...month} dates={mine.rows} closed={closed} />}
                <MuhurtaTable rows={mine.rows} />
              </>
            )}
        </div>
      )}
    </div>
  );
}
