import type { KundliFullResult, Planet } from "@/lib/api/types";

/** The Moon sign (chandra rashi) of a birth, also when its time is not known: "Meri rashi" on /rashifal-2027/. */

const DAY = 1440;
/** The two readings of a day without a birth time: its first and its last minute. */
export const DAY_ENDS = ["00:00", "23:59"] as const;

/** The minute of the day at which the Moon went into the next sign, from the readings at 00:00 and 23:59. Its place and its speed
 *  at both ends give its way between them (a cubic): within a minute of the API's own answer. */
export function changeMinute(from: Pick<Planet, "longitude" | "speed" | "sign_index">, to: Pick<Planet, "longitude" | "speed">): number {
  const span = (DAY - 1) / DAY, way = (to.longitude - from.longitude + 360) % 360, goal = (from.sign_index + 1) * 30 - from.longitude;
  const at = (x: number) => (x ** 3 - 2 * x ** 2 + x) * span * from.speed + (3 * x ** 2 - 2 * x ** 3) * way + (x ** 3 - x ** 2) * span * to.speed;
  let low = 0, high = 1;
  for (let i = 0; i < 30; i++) { const mid = (low + high) / 2; if (at(mid) < goal) low = mid; else high = mid; }
  return Math.round(high * (DAY - 1));
}

/** How far the Moon is from the nearer end of its sign, in minutes before (-) or after (+) the birth. */
export function minutesToChange(moon: Pick<Planet, "degrees" | "speed">): number {
  const back = (moon.degrees / moon.speed) * DAY, ahead = ((30 - moon.degrees) / moon.speed) * DAY;
  return back < ahead ? -back : ahead;
}

/** The sign of a date in English newspapers (sun sign): the tropical one, so the ayanamsa goes back on. */
export const sunSign = (r: Pick<KundliFullResult, "planets" | "ascendant">) =>
  Math.floor((((r.planets.Sun.longitude + r.ascendant.ayanamsa) % 360) + 360) % 360 / 30);

/** 642 -> "सुबह 10:42" / "10:42 am" */
export function clockWords(minute: number, isHi: boolean): string {
  const m = ((Math.round(minute) % DAY) + DAY) % DAY, h = Math.floor(m / 60), text = `${h % 12 || 12}:${String(m % 60).padStart(2, "0")}`;
  if (!isHi) return `${text} ${h < 12 ? "am" : "pm"}`;
  return `${h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 19 ? "शाम" : "रात"} ${text}`;
}
