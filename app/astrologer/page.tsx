import type { Metadata } from "next";
import Door from "./Door";
import "./workbench.css";

// Not linked and not indexed until the owner opens it. Who may use it is the API's switch, SITE_DESK (GrahaAPI backend/app/site_desk.py).
export const metadata: Metadata = {
  title: "ज्योतिष डेस्क | Jyotish Desk",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Door />;
}
