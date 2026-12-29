import type { Metadata } from "next";
import HomePage from "@/components/HomePage";

export const metadata: Metadata = {
  // "Shivani astrologer" is how people type the name (Search Console, Dec 2026)
  title: "Astrologer Shivani (AstroShivanii) — ज्योतिषी शिवानी से परामर्श, ₹499 से",
  description:
    "शादी, नौकरी, पैसा या घर का सवाल ज्योतिषी शिवानी से पूछें। वे ख़ुद कुंडली देखकर 24 घंटे में WhatsApp पर जवाब देती हैं। पहले 10 मिनट की बात मुफ़्त।",
  openGraph: {
    title: "Astrologer Shivanii — ज्योतिषी शिवानी से ऑनलाइन परामर्श, ₹499 से",
    description:
      "शादी, नौकरी, पैसा या घर का सवाल ज्योतिषी शिवानी से पूछें। वे ख़ुद कुंडली देखकर 24 घंटे में WhatsApp पर जवाब देती हैं। पहले 10 मिनट की बात मुफ़्त।",
    url: "/",
    // Next.js does NOT deep-merge `openGraph` with the layout's — a page-level
    // block replaces it wholesale, so `images` must be repeated here or the
    // og:image tag silently disappears for this page (confirmed via built
    // output before this fix).
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Astrologer Shivanii — Personal Vedic Astrology Readings" }],
  },
};

export default function Page() {
  return <HomePage />;
}
