import type { Metadata } from "next";
import type { FaqItem } from "@/lib/faq";
import TarotPage from "./TarotPage";

export const metadata: Metadata = {
  // In the words people type (Search Console, Dec 2026): the clicks come from "tarot card reading free in hindi" and
  // "free 3 card tarot reading in hindi"; "three tarot card reading" and "3 card tarot" are shown but not opened.
  title: { absolute: "Free 3 Card Tarot Reading in Hindi, Online — मुफ्त टैरो कार्ड रीडिंग" },
  description:
    "Free tarot card reading in Hindi: shuffle the deck, draw 3 cards (past, present, future). हर कार्ड का मतलब आसान हिंदी में। हाँ या नहीं और आज का कार्ड भी, बिना साइन-अप।",
  alternates: { canonical: "/tools/tarot/" },
};

const FAQS: FaqItem[] = [
  {
    q: {
      hi: "क्या यह टैरो रीडिंग सच में मुफ्त है?",
      en: "Is this tarot reading really free?",
    },
    a: {
      hi: "हाँ, यह 3-कार्ड स्प्रेड (अतीत–वर्तमान–भविष्य) पूरी तरह मुफ्त है — न कोई साइन-अप, न कोई छिपा चार्ज। आप जितनी बार चाहें कार्ड निकाल सकते हैं, और रीडिंग को PDF की तरह डाउनलोड भी कर सकते हैं। किसी एक सवाल का गहरा, पर्सनल जवाब चाहिए तो शिवानी जी से सीधे पूछने की पेड सेवा (₹499) अलग से मिलती है।",
      en: "Yes, this 3-card spread (past–present–future) is completely free — no sign-up, no hidden charge. You can draw cards as often as you like and download the reading as a PDF too. If you want a deep, personal answer to one question, the paid service of asking Shivanii directly (₹499) is available separately.",
    },
  },
  {
    q: {
      hi: "उल्टा (reversed) कार्ड निकले तो क्या यह बुरा संकेत है?",
      en: "Is a reversed card a bad sign?",
    },
    a: {
      hi: "नहीं, डरने की बात नहीं। उल्टे कार्ड का अर्थ है कि उसी कार्ड की ऊर्जा रुकी हुई, देर से आने वाली या भीतर की ओर मुड़ी हुई है — यह 'बुरा फल' नहीं, बल्कि ध्यान देने का संकेत है। रीडिंग में उल्टा कार्ड आने पर उसका अर्थ वहीं समझाया भी जाता है।",
      en: "No, there's nothing to fear. A reversed card means the energy of that same card is blocked, delayed or turned inward — not a 'bad outcome', but a sign to pay attention. When a reversed card comes up, its meaning is explained right there in the reading.",
    },
  },
  {
    q: {
      hi: "इस रीडिंग में कौन सा टैरो डेक इस्तेमाल होता है?",
      en: "Which tarot deck does this reading use?",
    },
    a: {
      hi: "क्लासिक राइडर-वेट-स्मिथ डेक (1909) — टैरो की दुनिया का सबसे प्रचलित डेक, जिसमें 78 कार्ड होते हैं: 22 मेजर अर्काना (जीवन के बड़े मोड़) और 56 माइनर अर्काना (वैंड्स, कप्स, स्वॉर्ड्स, पेंटाकल्स)। फिलहाल यही एकमात्र डेक यहाँ है।",
      en: "The classic Rider-Waite-Smith deck (1909) — the most widely used deck in the tarot world, with 78 cards: 22 Major Arcana (life's big turning points) and 56 Minor Arcana (Wands, Cups, Swords and Pentacles). For now it is the only deck available here.",
    },
  },
  {
    q: {
      hi: "क्या टैरो कार्ड भविष्य पक्का बता देते हैं?",
      en: "Can tarot cards tell the future for certain?",
    },
    a: {
      hi: "नहीं — और जो ऐसा दावा करे, उससे सावधान रहें। टैरो इस क्षण की ऊर्जा और संभावित दिशा की ओर इशारा करता है; कार्ड भाग्य तय नहीं करते, फ़ैसला आपके ही हाथ में रहते हैं। किसी सवाल का समयबद्ध, ज्योतिषीय जवाब चाहिए तो जन्म कुंडली या प्रश्न ज्योतिष ज़्यादा सही है — जो ग्रहों के असली कैलकुलेशन पर आधारित होता है।",
      en: "No — and be wary of anyone who claims they can. Tarot points to the energy of this moment and its likely direction; the cards don't decide your fate, the decisions stay in your hands. If you want a time-bound, astrological answer to a question, a birth chart or Prashna (horary) astrology is better suited — it rests on real astronomical calculation.",
    },
  },
];

export default function Page() {
  return (
    <TarotPage
      kind="three"
      path="/tools/tarot/"
      name="Tarot Reading"
      nameHi="टैरो कार्ड रीडिंग"
      description="Free 3-card tarot reading — past, present, future — using the classic Rider-Waite-Smith deck."
      faqs={FAQS}
    />
  );
}
