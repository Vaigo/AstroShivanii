/** Site-wide contact config — single source of truth. */
export const WHATSAPP_NUMBER = "919172207635";
export const PHONE_NUMBER = "+919172207635";   // tel: link — same number as WhatsApp
export const CONTACT_EMAIL = "guide.shivanii@gmail.com";

export function waLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** The astrologer's desk is open to everyone: the homepage shows its button and banner, and Google may list /astrologer/.
 *  Turn it together with SITE_DESK on the API, which is what really lets people in. */
export const DESK_OPEN = false;
