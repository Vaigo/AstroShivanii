import type { Metadata } from "next";
import type { FaqItem } from "@/lib/faq";
import TarotPage from "../TarotPage";

export const metadata: Metadata = {
  title: { absolute: "Yes or No Tarot Card Reading, Free in Hindi — हाँ या नहीं टैरो" },
  description:
    "Free yes or no tarot in Hindi: मन में एक सवाल रखें, एक कार्ड निकालें और जानें कि कार्ड का इशारा हाँ है, नहीं है या शायद। कार्ड का मतलब भी, बिना साइन-अप।",
  alternates: { canonical: "/tools/tarot/yes-no/" },
};

const FAQS: FaqItem[] = [
  {
    q: { hi: "हाँ, नहीं या शायद कैसे तय होता है?", en: "How is yes, no or maybe decided?" },
    a: {
      hi: "78 कार्डों में से एक कार्ड निकलता है। सूर्य, तारा और संसार जैसे शुभ कार्ड सीधे आएं तो जवाब हाँ है। मीनार और शैतान जैसे कार्ड, या कोई भी उल्टा आया कार्ड, नहीं की तरफ़ गिना जाता है। जो कार्ड दोनों तरफ़ नहीं झुकते, वे शायद हैं। पूरी लिस्ट इसी पेज पर दी है।",
      en: "One card is drawn from the 78. Bright cards such as The Sun, The Star and The World say yes when they come upright. Cards such as The Tower and The Devil, or any card that comes reversed, count as a no. Cards that lean neither way are a maybe. The full list is on this page.",
    },
  },
  {
    q: { hi: "किस तरह का सवाल पूछना चाहिए?", en: "What kind of question should I ask?" },
    a: {
      hi: "ऐसा सवाल जिसका जवाब हाँ या नहीं में हो सके और जो आपके अपने फ़ैसले के बारे में हो, जैसे \"क्या मुझे यह नौकरी लेनी चाहिए?\"। \"कब होगा\" या \"कैसे होगा\" जैसे सवालों के लिए 3 कार्ड वाली रीडिंग ज़्यादा काम की है।",
      en: "One that can be answered with yes or no and is about your own decision, such as \"Should I take this job?\". For questions that begin with when or how, the 3-card reading is more useful.",
    },
  },
  {
    q: { hi: "जवाब पसंद न आए तो क्या दोबारा कार्ड निकाल सकते हैं?", en: "Can I draw again if I don't like the answer?" },
    a: {
      hi: "निकाल सकते हैं, टूल रोकता नहीं। पर टैरो की परंपरा में एक ही सवाल पर उसी दिन बार-बार कार्ड निकालना ठीक नहीं माना जाता, क्योंकि जवाब साफ़ होने के बजाय उलझ जाता है। हालात बदलें, तब दोबारा पूछें।",
      en: "You can, the tool does not stop you. But tarot tradition advises against asking the same thing again on the same day: the answer gets more confusing, not clearer. Ask again when the situation has changed.",
    },
  },
  {
    q: { hi: "क्या इस जवाब पर बड़ा फ़ैसला ले सकते हैं?", en: "Can I base a big decision on this answer?" },
    a: {
      hi: "सिर्फ़ इस पर नहीं। कार्ड इस पल का एक इशारा है, पक्की भविष्यवाणी नहीं। सेहत, पैसे या क़ानून के मामलों में डॉक्टर या जानकार से ही पूछें। शादी या नौकरी जैसे सवाल पर जन्म कुंडली से मिला जवाब ज़्यादा साफ़ होता है।",
      en: "Not on this alone. The card is a hint about this moment, not a sure prediction. For health, money or legal matters ask a doctor or an expert. For questions such as marriage or a job, a birth chart gives a clearer answer.",
    },
  },
  {
    q: { hi: "क्या यह हाँ या नहीं वाला टैरो मुफ्त है?", en: "Is this yes or no tarot free?" },
    a: {
      hi: "हाँ, पूरी तरह मुफ्त है: न साइन-अप, न कोई छिपा चार्ज। रीडिंग को PDF में सेव भी कर सकते हैं।",
      en: "Yes, completely: no sign-up and no hidden charge. You can also save the reading as a PDF.",
    },
  },
];

export default function Page() {
  return (
    <TarotPage
      kind="yes-no"
      path="/tools/tarot/yes-no/"
      name="Yes or No Tarot"
      nameHi="हाँ या नहीं टैरो"
      description="Free yes or no tarot: hold one question in mind, draw one card and read what it says, in Hindi and English."
      faqs={FAQS}
    />
  );
}
