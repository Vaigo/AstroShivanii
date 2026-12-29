import { MONTHS_HI, WEEKDAYS_HI, fmtHi, fmtHiShort, weekdayHi } from "@/lib/hi-date";
import { firstWindow, type ClosedSpan, type FinderDate } from "@/lib/muhurta-days";
import { choghadiyaHi, nakshatraHi, timeRangeHi, tithiHi } from "@/lib/panchang-words";

const Star = ({ d }: { d: FinderDate }) => (d.quality === "Excellent" ? <span title="उत्तम" className="mu-star"> ★</span> : null);

/** The next good days as cards. `keep`: how many stay once the past ones are hidden (MuhurtaPastHider);
 *  `year`: the page's own year, which a date need not repeat. */
export function MuhurtaCards({ dates, purpose, year, keep }: { dates: FinderDate[]; purpose: string; year: number; keep: number }) {
  return (
    <div data-mu-group data-mu-keep={keep} className="mu-cards">
      {dates.map((d) => {
        const best = firstWindow(d, purpose);
        return (
          <div key={d.date} data-mu-date={d.date} className="mu-card">
            <div className="mu-card-date">
              {d.date.startsWith(String(year)) ? fmtHiShort(d.date) : fmtHi(d.date)}
            </div>
            <div className="mu-card-day">{weekdayHi(d.date)}<Star d={d} /></div>
            <div className="mu-card-time">शुभ समय: <strong>{best ? timeRangeHi(best.start, best.end) : "—"}</strong></div>
          </div>
        );
      })}
    </div>
  );
}

/** The whole year on one screen: every month with its good days. `href` leads to the month's own page or table. */
export function MuhurtaYear({ months }: { months: { name: string; href: string; dates: FinderDate[] }[] }) {
  return (
    <table className="mu-year devanagari">
      <tbody>
        {months.map((m) => (
          <tr key={m.name} data-mu-group>
            <th scope="row"><a href={m.href}>{m.name}</a></th>
            <td>
              {m.dates.map((d) => <span key={d.date} data-mu-date={d.date} className="mu-mo">{Number(d.date.slice(8))}<Star d={d} /></span>)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** One month's good days with all their good hours. */
export function MuhurtaTable({ rows }: { rows: FinderDate[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="mu-table devanagari">
        <thead>
          <tr>
            <th>तारीख</th>
            <th>शुभ समय</th>
            <th>नक्षत्र · तिथि</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.date} data-mu-date={d.date}>
              <td>
                <strong>{fmtHiShort(d.date)}</strong>
                <Star d={d} />
                <br />
                <small>{weekdayHi(d.date)}</small>
              </td>
              <td>
                {d.auspicious_slots.length === 0 ? "—" : d.auspicious_slots.map((sl) => (
                  <div key={sl.start} className="mu-slot">
                    {timeRangeHi(sl.start, sl.end)} <small>({choghadiyaHi(sl.choghadiya)})</small>
                  </div>
                ))}
              </td>
              <td style={{ fontSize: "0.85rem" }}>
                {nakshatraHi(d.nakshatra)} · {tithiHi(d.tithi, d.paksha)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The month at a glance: good days in gold, the days of a closed stretch (kharmas ...) in grey. */
export function MuhurtaCalendar({ year, month, dates, closed }: { year: number; month: number; dates: FinderDate[]; closed: ClosedSpan[] }) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const iso = (day: number) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const cells = [...Array<number | null>(first).fill(null), ...Array.from({ length }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return (
    <table className="mu-cal devanagari">
      <caption>{MONTHS_HI[month - 1]} {year}</caption>
      <thead>
        <tr>{WEEKDAYS_HI.map((w) => <th key={w} scope="col"><abbr title={w}>{w.replace("वार", "")}</abbr></th>)}</tr>
      </thead>
      <tbody>
        {Array.from({ length: cells.length / 7 }, (_, w) => (
          <tr key={w}>
            {cells.slice(w * 7, w * 7 + 7).map((day, i) => {
              if (day === null) return <td key={i} />;
              const good = dates.find((d) => d.date === iso(day));
              if (good) return <td key={i} className="mu-cal-good"><strong>{day}</strong><Star d={good} /></td>;
              return <td key={i} className={closed.some((c) => c.from <= iso(day) && iso(day) <= c.to) ? "mu-cal-closed" : undefined}>{day}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
