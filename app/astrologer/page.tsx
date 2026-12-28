import type { Metadata, Viewport } from "next";
import { DESK_OPEN } from "@/lib/config";
import Door from "./Door";
import "./workbench.css";
import "./phone.css";

// Linked and indexed only while DESK_OPEN (lib/config.ts). Who may use it is the API's switch, SITE_DESK (GrahaAPI backend/app/site_desk.py).
export const metadata: Metadata = {
  title: "ज्योतिष डेस्क | Jyotish Desk",
  description: "ज्योतिषियों के लिए कुंडली, 23 वर्ग, 128 योग, 14 दशाएँ, गोचर, सर्वतोभद्र और सुदर्शन चक्र, केपी, जैमिनी, लाल किताब, मुहूर्त, प्रश्न, पंचांग और PDF रिपोर्ट।",
  alternates: { canonical: "/astrologer/" },
  ...(DESK_OPEN ? {} : { robots: { index: false, follow: false } }),
};

/** The phone's own bar above the page takes the colour of the desk's. */
export const viewport: Viewport = { themeColor: "#511320" };

export default function Page() {
  return <Door />;
}
