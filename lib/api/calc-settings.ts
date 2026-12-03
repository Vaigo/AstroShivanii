/**
 * Calculation settings this site sends with every GrahaAPI calculation request.
 *
 * astroshivanii.com follows Shivanii ji's own practice: the true node (spashta Rahu) for Rahu and Ketu, shown
 * with their real motion, so Rahu and Ketu are occasionally direct (decided 2026-12-03). GrahaAPI's default is
 * the mean node, so without this the site's charts, transits and rashifal would use the mean node. The site's
 * own /v1/site/* endpoints (paid products, reports) get the same setting on the server, so it is not sent there.
 */
export const CALC_SETTINGS = { node: "true" } as const;

/** `body` with the site's calculation settings added, for a GrahaAPI calculation path. A body that already
 *  carries its own `settings`, a non-object body and every /v1/site/* path are left as they are. */
export function withCalcSettings(path: string, body: unknown): unknown {
  if (!path.startsWith("/v1/") || path.startsWith("/v1/site/")) return body;
  if (body === null || typeof body !== "object" || Array.isArray(body) || "settings" in body) return body;
  return { ...(body as Record<string, unknown>), settings: CALC_SETTINGS };
}
