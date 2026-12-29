import { fmtHi } from "@/lib/hi-date";
import { FESTIVAL_PAGES, computeFestival, livePages } from "@/lib/festival-pages";
import { READINGS, readingName } from "@/lib/readings";
import { YEAR_LINKS } from "@/lib/year-links";

/** /llms.txt: what this site holds, for assistants that answer from the web. Built from the same data as the
 *  pages, so nothing in it can go stale. Only what the pages themselves say. */
export const dynamic = "force-static";

const SITE = "https://astroshivanii.com";
const at = (name: string, path: string, more = "") => `- [${name}](${SITE}${path})${more ? `: ${more}` : ""}`;

export async function GET() {
  const year = Math.max(...FESTIVAL_PAGES.map((p) => p.year));
  const festivals = await Promise.all(livePages.filter((p) => p.year === year).map(async (p) => {
    const c = await computeFestival(p);
    return at(`${p.def.en} ${p.year}`, `/festivals/${p.slug}/`, c.lasts ? `${c.lasts.from} to ${c.lasts.to}` : c.date ? `${c.date} (${fmtHi(c.date)})` : "");
  }));
  const text = [
    "# AstroShivanii (astroshivanii.com)",
    "",
    "> Vedic astrology by Astrologer Shivanii, in Hindi and English: free tools, dates of vrats and festivals with puja times, and personal readings at a flat price.",
    "",
    "All positions are sidereal with the Lahiri ayanamsa. Dates and hours of vrats, festivals, transits and eclipses are for New Delhi in Indian time unless a page names another city. Festival dates follow the tithi rules of the North Indian calendar.",
    "",
    `## Dates of ${year}`,
    ...YEAR_LINKS.map((l) => at(l.en, l.href)),
    "",
    `## Festivals of ${year}`,
    ...festivals,
    "",
    "## Every day, by city",
    at("Rahu Kaal today", "/rahu-kaal/"), at("Choghadiya today", "/choghadiya/"), at("Panchang for any city and date", "/tools/panchang/"), at("Daily Rashifal", "/rashifal/"),
    "",
    "## Free tools",
    at("Free Kundli (birth chart)", "/tools/kundli/"), at("Kundli Matching (Guna Milan)", "/tools/matching/"), at("Sade Sati check", "/tools/sade-sati/"),
    at("Kaal Sarp Dosha check", "/tools/kaal-sarp-dosha/"), at("Numerology", "/tools/numerology/"), at("Tarot, 3 cards", "/tools/tarot/"), at("Yes or no tarot", "/tools/tarot/yes-no/"), at("Tarot card of the day", "/tools/tarot/daily/"), at("Lal Kitab", "/tools/lal-kitab/"),
    "",
    "## Personal readings by Shivanii (flat price, no per-minute charge)",
    ...READINGS.map((r) => at(readingName(r.slug, "en"), `/readings/${r.slug}/`, `₹${r.priceINR.toLocaleString("en-IN")}`)),
    "",
    "## About",
    at("About Shivanii", "/about/"), at("Contact", "/contact/"), at("Questions and answers", "/faq/"),
    "",
  ].join("\n");
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
