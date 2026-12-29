import type { Metadata } from "next";
import type { FaqItem } from "@/lib/faq";
import TarotPage from "../TarotPage";

export const metadata: Metadata = {
  title: { absolute: "Free Daily Tarot Card in Hindi — आज का टैरो कार्ड" },
  description:
    "Free daily tarot in Hindi: आज का अपना टैरो कार्ड निकालें और आसान हिंदी में पढ़ें कि आज किस बात पर ध्यान देना है। हर दिन एक नया कार्ड, बिना साइन-अप।",
  alternates: { canonical: "/tools/tarot/daily/" },
};

const FAQS: FaqItem[] = [
  {
    q: { hi: "आज का कार्ड कैसे चुना जाता है?", en: "How is today's card chosen?" },
    a: {
      hi: "राइडर-वेट-स्मिथ डेक के 78 कार्ड फेंटे जाते हैं और उनमें से एक आपके लिए निकलता है। वह आज आधी रात तक आपका कार्ड रहता है: इसी फ़ोन और ब्राउज़र में पेज दोबारा खोलें तो वही दिखेगा।",
      en: "The 78 cards of the Rider-Waite-Smith deck are shuffled and one is drawn for you. It stays your card until midnight: open the page again on the same phone and browser and you see the same one.",
    },
  },
  {
    q: { hi: "क्या सबको एक ही कार्ड दिखता है?", en: "Does everyone get the same card?" },
    a: {
      hi: "नहीं, हर व्यक्ति का कार्ड अलग निकलता है। राशि के हिसाब से दिन जानना हो तो आज का राशिफल देखें, वह चंद्रमा की चाल से बनता है।",
      en: "No, everyone draws their own. If you want the day by your sign, see the daily rashifal, which is worked out from the Moon's movement.",
    },
  },
  {
    q: { hi: "कार्ड दिन के किस समय निकालना चाहिए?", en: "What time of day should I draw it?" },
    a: {
      hi: "कोई पक्का नियम नहीं है। ज़्यादातर लोग सुबह, दिन शुरू करने से पहले निकालते हैं, और शाम को सोचते हैं कि कार्ड की बात दिन में कहाँ दिखी।",
      en: "There is no fixed rule. Most people draw it in the morning, before the day begins, and think in the evening about where the card showed itself.",
    },
  },
  {
    q: { hi: "उल्टा कार्ड आए तो क्या दिन खराब जाएगा?", en: "Does a reversed card mean a bad day?" },
    a: {
      hi: "नहीं। उल्टा कार्ड बताता है कि वही बात आज रुकी हुई है या धीरे चलेगी। यह ध्यान देने का इशारा है, डरने का नहीं।",
      en: "No. A reversed card says that the same thing is held back or slow today. It asks for attention, not for fear.",
    },
  },
  {
    q: { hi: "क्या रोज़ का टैरो कार्ड मुफ्त है?", en: "Is the daily tarot card free?" },
    a: {
      hi: "हाँ, हर दिन मुफ्त है और साइन-अप नहीं चाहिए। किसी एक बात का हाँ या नहीं में जवाब चाहिए तो \"हाँ या नहीं\" वाला टैरो देखें, और पूरी बात समझनी हो तो 3 कार्ड वाली रीडिंग।",
      en: "Yes, free every day and without a sign-up. For a yes or no to one question use the yes or no tarot, and to see a matter as a whole use the 3-card reading.",
    },
  },
];

export default function Page() {
  return (
    <TarotPage
      kind="daily"
      path="/tools/tarot/daily/"
      name="Tarot Card of the Day"
      nameHi="आज का टैरो कार्ड"
      description="Free daily tarot: draw your one card for today and read its meaning, in Hindi and English."
      faqs={FAQS}
    />
  );
}
