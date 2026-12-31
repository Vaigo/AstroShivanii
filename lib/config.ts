/** Site-wide contact config — single source of truth. */
export const WHATSAPP_NUMBER = "919172207635";
export const PHONE_NUMBER = "+919172207635";   // tel: link — same number as WhatsApp
export const CONTACT_EMAIL = "guide.shivanii@gmail.com";

/** Shivanii's pages elsewhere. Put the full address here once a page exists: the footer then shows it on every page, and
 *  search engines learn that it is the same person (sameAs in components/StructuredData.tsx). Empty = shown nowhere. */
export const SOCIAL: { name: string; icon: "instagram" | "youtube" | "star"; url: string }[] = [
  { name: "Instagram", icon: "instagram" as const, url: "https://www.instagram.com/astro.shivanii/" },
  { name: "YouTube", icon: "youtube" as const, url: "https://www.youtube.com/@AstrologistShivanii" },
  { name: "Google Reviews", icon: "star" as const, url: "" },
].filter((s) => s.url);

export function waLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** The astrologer's desk is open to everyone: the homepage shows its button and banner, and Google may list /astrologer/.
 *  Turn it together with SITE_DESK on the API, which is what really lets people in. */
export const DESK_OPEN = true;

/** The desk's prices: the same numbers as INTRO_PRICE_INR, INTRO_MONTHS, PRICE_INR and MARK_PRICE_INR in GrahaAPI
 *  backend/app/site_desk.py, which decides what is charged. `full` is what every month after the first ones really
 *  costs, so it may stand crossed out beside `intro`; never cross out a price nobody pays. */
export const DESK_PRICE = { intro: 15, months: 3, full: 199, mark: 99 };
