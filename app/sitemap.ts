import { DESK_OPEN } from "@/lib/config";
import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { READINGS } from "@/lib/readings";
import { NAKSHATRAS } from "@/lib/nakshatras";
import { RASHIS } from "@/lib/rashis";
import { RASHIFAL_2027 } from "@/lib/rashifal2027";
import { SEO_CITIES } from "@/lib/seo-cities";
import { liveMonthPages, livePages, monthPageHref } from "@/lib/muhurta-pages";
import { livePages as liveFestivals, NEW_YEAR } from "@/lib/festival-pages";
import { liveVratPages } from "@/lib/vrat-pages";
import { BAKE_DATE } from "@/lib/baked";

/**
 * Programmatic sitemap — replaces the old hand-edited public/sitemap.xml,
 * which had already drifted (shubh-muhurta and palmistry were missing).
 * Every route list is imported from the same data the pages themselves are
 * generated from, so new slugs can never be forgotten again.
 *
 * Excluded on purpose: /account, /admin (private), /tools/time-rectification
 * (unpublished, noindex — see the note in its page.tsx).
 */

const BASE = "https://astroshivanii.com";

const STATIC_ROUTES = [
  "", // home
  "/tools",
  "/faq",
  "/guides",
  "/readings",
  "/about",
  "/contact",
  "/book",
  "/privacy",
  "/terms",
  "/nakshatra",
  "/rashi",
  "/festivals-2027",
  ...(BAKE_DATE < "2027" ? ["/festivals-2026"] : []), // from January it sends its visitors on to 2027's
  "/gochar-2027",
  "/gochar-2027/shani",
  "/gochar-2027/guru",
  "/grahan-2027",
  "/rahu-kaal",
  "/muhurta",
  "/choghadiya",
  "/rashifal",
];

// hub pages whose content the build recomputes every night (see lib/baked.ts)
const DATA_ROUTES = new Set(["/rahu-kaal", "/choghadiya", "/rashifal"]);

const TOOLS = [
  "panchang",
  "kundli",
  "matching",
  "rashifal",
  "tarot",
  "tarot/yes-no",
  "tarot/daily",
  "sade-sati",
  "numerology",
  "baal-kundli",
  "turant-uttar",
  "lal-kitab",
  "lucky-colors",
  "kaal-sarp-dosha",
  "favorable-alphabet",
  "personal-year",
  "karmic-debt",
  "name-correction",
  "numerology-suite",
  "varshphal-yearly",
  "shubh-muhurta",
  "palmistry",
];

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // lastModified is only claimed where the build really recomputes the page's content: the daily pages and
  // the muhurta lists (dates drop out as they pass) carry the build day. The festival pages are computed from
  // a fixed calendar year and everything else is unchanged by the nightly rebuild, so those state no date
  // rather than a new one every night.
  const url = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    recomputed = false,
  ) => ({
    url: `${BASE}${path}/`.replace(/\/\/$/, "/"),
    ...(recomputed ? { lastModified: BAKE_DATE } : {}),
    changeFrequency,
    priority,
  });

  return [
    url("", 1.0, "daily"),
    ...STATIC_ROUTES.slice(1).map((r) => url(r, 0.7, DATA_ROUTES.has(r) ? "daily" : "weekly", DATA_ROUTES.has(r))),
    ...TOOLS.map((t) => url(`/tools/${t}`, 0.9, "weekly")),
    ...GUIDES.map((g) => url(`/guides/${g.slug}`, 0.7, "monthly")),
    ...READINGS.map((r) => url(`/readings/${r.slug}`, 0.8, "monthly")),
    ...NAKSHATRAS.map((n) => url(`/nakshatra/${n.slug}`, 0.6, "monthly")),
    ...RASHIS.map((r) => url(`/rashi/${r.slug}`, 0.6, "monthly")),
    ...SEO_CITIES.map((c) => url(`/rahu-kaal/${c.slug}`, 0.8, "daily", true)),
    ...SEO_CITIES.map((c) => url(`/choghadiya/${c.slug}`, 0.8, "daily", true)),
    ...RASHIS.map((r) => url(`/rashifal/${r.slug}`, 0.8, "daily", true)),
    url("/rashifal-2027", 0.9, "weekly"),
    ...(DESK_OPEN ? [url("/astrologer", 0.7, "monthly")] : []),
    ...RASHIFAL_2027.map((b) => url(`/rashifal-2027/${b.slug}`, 0.9, "monthly")),
    ...livePages.map((p) => url(`/muhurta/${p.slug}`, 0.9, "weekly", true)),
    ...liveMonthPages.map((p) => url(monthPageHref(p).slice(0, -1), 0.9, "weekly", true)),
    ...liveFestivals.map((p) => url(`/festivals/${p.slug}`, p.year === NEW_YEAR ? 0.9 : 0.5, "weekly")),
    ...liveVratPages.map((p) => url(`/vrat/${p.slug}`, 0.9, "weekly")),
  ];
}
