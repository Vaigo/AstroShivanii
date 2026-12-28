import type { Metadata, Viewport } from "next";
import { DESK_OPEN } from "@/lib/config";
import { VARGAS } from "./data";
import Door from "./Door";
import { DASHA_COUNT, DESK_FAQ } from "./pitch";
import "./workbench.css";
import "./door.css";
import "./phone.css";

// Linked and indexed only while DESK_OPEN (lib/config.ts). Who may use it is the API's switch, SITE_DESK (GrahaAPI backend/app/site_desk.py).
export const metadata: Metadata = {
  title: "ज्योतिष डेस्क | Jyotish Desk",
  description: `ज्योतिषियों के लिए कुंडली, ${VARGAS.length} वर्ग, 128 योग, ${DASHA_COUNT} दशाएँ, गोचर, केपी, जैमिनी, लाल किताब, मुहूर्त, मिलान, पंचांग और आपके नाम की PDF रिपोर्ट।`,
  alternates: { canonical: "/astrologer/" },
  ...(DESK_OPEN ? {} : { robots: { index: false, follow: false } }),
};

/** The phone's own bar above the page takes the colour of the desk's. */
export const viewport: Viewport = { themeColor: "#511320" };

const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: DESK_FAQ.map((f) => ({ "@type": "Question", name: f.q.hi, acceptedAnswer: { "@type": "Answer", text: f.a.hi } })) };

export default function Page() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} /><Door /></>;
}
