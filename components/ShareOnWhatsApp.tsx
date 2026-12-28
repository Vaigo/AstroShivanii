"use client";

import { fmtHi, weekdayHi } from "@/lib/hi-date";
import { useIstTodayIso } from "@/lib/useToday";

/** "Send this list to the family": opens WhatsApp with the next few dates and the page's address. Dates that have
 *  passed since the page was built are left out. */
export default function ShareOnWhatsApp({ heading, dates, path }: { heading: string; dates: { date: string; time: string }[]; path: string }) {
  const today = useIstTodayIso();
  const next = dates.filter((d) => !today || d.date >= today).slice(0, 6);
  if (next.length === 0) return null;
  const text = [
    `*${heading}*`,
    ...next.map((d) => `• ${fmtHi(d.date)}, ${weekdayHi(d.date)}: ${d.time}`),
    `समय दिल्ली के हैं। अपने शहर का समय और पूरी लिस्ट: https://astroshivanii.com${path}`,
  ].join("\n");
  return (
    <a className="wa-share devanagari" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
      परिवार को WhatsApp पर भेजें
    </a>
  );
}
