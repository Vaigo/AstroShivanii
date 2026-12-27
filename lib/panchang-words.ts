/**
 * Plain words for panchang data, so a visitor who knows no astrology can read a date list (owner, 2026-12-12:
 * "language human friendly and easy"). The API answers in English terms (Shravana, Panchami, Amrit 07:05–08:23);
 * these turn them into everyday Hindi/English.
 */

const NAKSHATRA_HI: Record<string, string> = {
  Ashwini: "अश्विनी", Bharani: "भरणी", Krittika: "कृत्तिका", Rohini: "रोहिणी", Mrigashira: "मृगशिरा",
  Ardra: "आर्द्रा", Punarvasu: "पुनर्वसु", Pushya: "पुष्य", Ashlesha: "आश्लेषा", Magha: "मघा",
  "Purva Phalguni": "पूर्व फाल्गुनी", "Uttara Phalguni": "उत्तर फाल्गुनी", Hasta: "हस्त", Chitra: "चित्रा",
  Swati: "स्वाति", Vishakha: "विशाखा", Anuradha: "अनुराधा", Jyeshtha: "ज्येष्ठा", Mula: "मूल",
  "Purva Ashadha": "पूर्वाषाढ़ा", "Uttara Ashadha": "उत्तराषाढ़ा", Shravana: "श्रवण", Dhanishtha: "धनिष्ठा",
  Shatabhisha: "शतभिषा", "Purva Bhadrapada": "पूर्व भाद्रपद", "Uttara Bhadrapada": "उत्तर भाद्रपद",
  Revati: "रेवती",
};
const TITHI_HI: Record<string, string> = {
  Pratipada: "प्रतिपदा", Dwitiya: "द्वितीया", Tritiya: "तृतीया", Chaturthi: "चतुर्थी", Panchami: "पंचमी",
  Shashthi: "षष्ठी", Saptami: "सप्तमी", Ashtami: "अष्टमी", Navami: "नवमी", Dashami: "दशमी",
  Ekadashi: "एकादशी", Dwadashi: "द्वादशी", Trayodashi: "त्रयोदशी", Chaturdashi: "चतुर्दशी",
  Purnima: "पूर्णिमा", Amavasya: "अमावस्या",
};
const PAKSHA_HI: Record<string, string> = { Shukla: "शुक्ल", Krishna: "कृष्ण" };
const CHOGHADIYA_HI: Record<string, string> = { Amrit: "अमृत", Shubh: "शुभ", Labh: "लाभ", Char: "चर" };

/** "Shravana" -> "श्रवण" (the English name back when it is unknown). */
export function nakshatraHi(name: string): string {
  return NAKSHATRA_HI[name.trim()] ?? name;
}

/** "Panchami", "Shukla" -> "शुक्ल पंचमी". */
export function tithiHi(tithi: string, paksha?: string): string {
  const t = TITHI_HI[tithi] ?? tithi;
  if (tithi === "Purnima" || tithi === "Amavasya") return t;
  return paksha ? `${PAKSHA_HI[paksha] ?? paksha} ${t}` : t;
}

export function choghadiyaHi(name: string): string {
  return CHOGHADIYA_HI[name] ?? name;
}

function partOfDayHi(h: number): string {
  if (h < 4) return "रात";
  if (h < 12) return "सुबह";
  if (h < 16) return "दोपहर";
  if (h < 19) return "शाम";
  return "रात";
}

function clock12(hhmm: string): { h: number; text: string } {
  const [h, m] = hhmm.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { h, text: `${h12}:${String(m).padStart(2, "0")}` };
}

/** "07:05", "08:23" -> "सुबह 7:05 से 8:23"; across a part of the day: "सुबह 11:12 से दोपहर 12:32". */
export function timeRangeHi(start: string, end: string): string {
  const a = clock12(start), b = clock12(end);
  const pa = partOfDayHi(a.h), pb = partOfDayHi(b.h);
  return pa === pb ? `${pa} ${a.text} से ${b.text}` : `${pa} ${a.text} से ${pb} ${b.text}`;
}

/** "07:05", "08:23" -> "7:05 am – 8:23 am". */
export function timeRangeEn(start: string, end: string): string {
  const f = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  };
  return `${f(start)} – ${f(end)}`;
}

/** Kharmas: the Sun in Dhanu or Meena (sidereal, Lahiri), when the finder fixes no muhurat for a vehicle,
 *  property, business or education start (GrahaAPI backend/app/routers/muhurta.py _KHARMAS_PURPOSES). Dates are
 *  the Sun's sign changes in IST, computed with the GrahaAPI engine on 2026-12-12; first and last day inclusive. */
export const KHARMAS_SPANS: { from: string; to: string }[] = [
  { from: "2026-12-16", to: "2027-01-14" },
  { from: "2027-03-15", to: "2027-04-14" },
  { from: "2027-12-16", to: "2028-01-15" },
  { from: "2028-03-14", to: "2028-04-13" },
];
