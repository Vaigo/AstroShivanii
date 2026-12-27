import type { Metadata } from "next";
import AboutPage from "./AboutPage";

export const metadata: Metadata = {
  // The name-query landing page: carries both spellings (Shivanii / Shivani)
  // and the Hindi name — the "शिवानी ज्योतिषी" SERP has no real astrologer
  // ranking at all (recon 2026-09-01), so this page targets it directly.
  title: "Astrologer Shivanii (ज्योतिषाचार्य शिवानी) — About",
  description:
    "शिवानी ज्योतिषी (Astrologer Shivani) से मिलिए: वे कुंडली कैसे पढ़ती हैं, किन बातों का ध्यान रखती हैं और बिना डराए साफ़ जवाब क्यों देती हैं। हिंदी और अंग्रेज़ी में परामर्श।",
  alternates: { canonical: "/about/" },
};

export default function Page() {
  return <AboutPage />;
}
