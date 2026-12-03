export interface FaqItem {
  q: { en: string; hi: string };
  a: { en: string; hi: string };
}

export const FAQS: FaqItem[] = [
  {
    // Brand FAQ: carries the single-i spelling ("Shivani", "Astro Shivani")
    // people actually type into Google — the site otherwise only used the
    // double-i brand spelling, so name searches had nothing to match.
    q: {
      en: "Is it Astrologer Shivani or Shivanii — which spelling is correct?",
      hi: "Astrologer Shivani या Shivanii — सही spelling क्या है?",
    },
    a: {
      en: "Both reach the same person. Astrologer Shivanii (double i) is the official spelling used on this site, but many people search for 'astrologer Shivani' or 'astro Shivani' with a single i — that's fine, you're in the right place: astroshivanii.com is her only official website.",
      hi: "दोनों एक ही व्यक्ति तक पहुंचती हैं। आधिकारिक spelling 'Shivanii' (double i) है, पर बहुत से लोग 'astrologer Shivani' या 'astro Shivani' (single i) खोजते हैं — कोई बात नहीं, आप सही जगह हैं: astroshivanii.com ही उनकी एकमात्र आधिकारिक website है।",
    },
  },
  {
    q: {
      en: "Does Shivanii really read every chart personally?",
      hi: "क्या शिवानी सच में हर कुंडली स्वयं पढ़ती हैं?",
    },
    a: {
      en: "Yes. Every reading is prepared by Shivanii herself — shaped around your chart and your questions, never a recycled report, with no team of ghost readers. This is also why she accepts only a limited number of personal readings each week.",
      hi: "हाँ। हर पाठन शिवानी स्वयं तैयार करती हैं — आपकी कुंडली और आपके प्रश्नों के अनुसार, कोई दोहराई गई रिपोर्ट नहीं। इसीलिए वे हर सप्ताह सीमित संख्या में ही व्यक्तिगत पाठन स्वीकार करती हैं।",
    },
  },
  {
    q: {
      en: "I don't know my exact birth time. Can I still get a reading?",
      hi: "मुझे अपना सटीक जन्म समय नहीं पता। क्या फिर भी पाठन हो सकता है?",
    },
    a: {
      en: "Yes. Without a birth time we use a sunrise chart and clearly mark which parts of the reading are reliable and which are approximate — honest about accuracy, never guessing silently. For deep readings without birth time, the Bhrigu Nadi technique works especially well.",
      hi: "हाँ। जन्म समय के बिना हम सूर्योदय कुंडली का उपयोग करते हैं और स्पष्ट बताते हैं कि पाठन का कौन सा भाग विश्वसनीय है और कौन सा अनुमानित। बिना जन्म समय के गहन पाठन के लिए भृगु नाड़ी तकनीक विशेष उपयोगी है।",
    },
  },
  {
    q: {
      en: "How is this different from astrology apps and chat platforms?",
      hi: "यह ज्योतिष ऐप्स और चैट प्लेटफ़ॉर्म से कैसे अलग है?",
    },
    a: {
      en: "Chat platforms charge per minute (₹10–₹50/min) and connect you to whoever is online. Here you get a flat price, an experienced, named astrologer, and a personal reading — not a rushed conversation against a running meter.",
      hi: "चैट प्लेटफ़ॉर्म प्रति मिनट (₹10–₹50/मिनट) शुल्क लेते हैं और जो भी ऑनलाइन हो उससे जोड़ देते हैं। यहाँ आपको निश्चित मूल्य, वर्षों के अनुभव वाली एक नामित ज्योतिषी और व्यक्तिगत पाठन मिलता है।",
    },
  },
  {
    q: {
      en: "How long does a reading take to arrive?",
      hi: "पाठन मिलने में कितना समय लगता है?",
    },
    a: {
      en: "Written readings are delivered within 48 hours on WhatsApp or email (Ask Shivanii Directly within 24 hours). Live consultations are scheduled at a mutually convenient slot after booking.",
      hi: "लिखित पाठन 48 घंटे के भीतर WhatsApp या ईमेल पर मिल जाता है (एक प्रश्न — 24 घंटे में)। लाइव परामर्श बुकिंग के बाद सुविधाजनक समय पर निर्धारित होता है।",
    },
  },
  {
    q: {
      en: "Which astrology system does Shivanii use?",
      hi: "शिवानी कौन सी ज्योतिष पद्धति का उपयोग करती हैं?",
    },
    a: {
      en: "Classical Vedic astrology with the Lahiri ayanamsa (the Indian Government standard), supported by KP, Lal Kitab, and Bhrigu Nadi where the question calls for it. Calculations run on a high-precision astronomical engine — the same data quality used by professional observatories.",
      hi: "शास्त्रीय वैदिक ज्योतिष, लाहिरी अयनांश (भारत सरकार का मानक) के साथ — और जहाँ आवश्यक हो वहाँ केपी, लाल किताब और भृगु नाड़ी। गणनाएं उच्च-परिशुद्धता खगोलीय इंजन पर होती हैं।",
    },
  },
  {
    q: {
      en: "Is the pricing really flat? No hidden charges?",
      hi: "क्या मूल्य वास्तव में निश्चित है? कोई छिपा शुल्क नहीं?",
    },
    a: {
      en: "Yes — every reading has one flat price shown upfront (₹499–₹3,999). No per-minute meters, no upsells mid-conversation, no 'special puja' pressure at the end. Payment is secure, through an online payment gateway.",
      hi: "हाँ — हर पाठन का एक निश्चित मूल्य पहले से दिखाया जाता है (₹499–₹3,999)। कोई प्रति मिनट मीटर नहीं, कोई छिपा शुल्क नहीं, अंत में किसी 'विशेष पूजा' का दबाव नहीं।",
    },
  },
  {
    q: {
      en: "Will Shivanii scare me with doshas and demand expensive remedies?",
      hi: "क्या शिवानी दोष बताकर डराएंगी और महंगे उपाय बताएंगी?",
    },
    a: {
      en: "Never. No fear-selling is a core principle here. If a dosha exists in your chart, you'll get an honest explanation of what it actually means (most doshas are far less scary than the internet suggests) and simple, practical remedies — never a pressured sale.",
      hi: "कभी नहीं। डर बेचना नहीं — यह हमारा मूल सिद्धांत है। यदि कुंडली में कोई दोष है, तो आपको उसका ईमानदार अर्थ बताया जाएगा (अधिकांश दोष उतने डरावने नहीं होते जितना इंटरनेट बताता है) और सरल, व्यावहारिक उपाय।",
    },
  },
  {
    q: {
      en: "Can I get my reading in Hindi?",
      hi: "क्या मुझे पाठन हिंदी में मिल सकता है?",
    },
    a: {
      en: "Of course — Hindi is Shivanii's first language and readings in Hindi are her specialty. English is fully available too. Choose whichever language you think and feel in.",
      hi: "बिलकुल — हिंदी शिवानी की मातृभाषा है और हिंदी में पाठन उनकी विशेषता है। अंग्रेज़ी भी पूर्णतः उपलब्ध है।",
    },
  },
  {
    q: {
      en: "What happens to my birth details? Are they private?",
      hi: "मेरी जन्म जानकारी का क्या होता है? क्या वह निजी रहती है?",
    },
    a: {
      en: "Your birth details are used only to prepare your reading. They are never sold, shared, or used for marketing. Card payments are handled entirely by a secure payment gateway — we never see or store card numbers.",
      hi: "आपकी जन्म जानकारी केवल आपका पाठन तैयार करने के लिए उपयोग होती है। इसे कभी बेचा या साझा नहीं किया जाता। कार्ड भुगतान पूरी तरह एक सुरक्षित payment gateway संभालता है।",
    },
  },
  {
    q: {
      en: "What if I'm not sure which reading to book?",
      hi: "यदि मुझे समझ नहीं आ रहा कि कौन सा पाठन बुक करूं?",
    },
    a: {
      en: "Start with a free 10-minute discovery call on WhatsApp. Shivanii will listen to your situation and honestly tell you which reading fits — or whether you need one at all.",
      hi: "WhatsApp पर निःशुल्क 10 मिनट की डिस्कवरी कॉल से शुरू करें। शिवानी आपकी स्थिति सुनकर ईमानदारी से बताएंगी कि कौन सा पाठन उपयुक्त है।",
    },
  },
  {
    q: {
      en: "Are the free tools really free? What's the catch?",
      hi: "क्या निःशुल्क टूल वास्तव में मुफ़्त हैं? इसमें क्या शर्त है?",
    },
    a: {
      en: "Really free — Kundli, Guna Milan, Rashifal, Tarot, Sade Sati and Numerology, with no sign-up and no limits. They run on the same calculation engine Shivanii uses. If a result raises questions, you can book a personal reading — that's the whole business model, openly stated.",
      hi: "वास्तव में मुफ़्त — कुंडली, गुण मिलान, राशिफल, टैरो, साढ़े साती और अंक ज्योतिष, बिना रजिस्ट्रेशन के। ये वही गणना इंजन उपयोग करते हैं जो शिवानी करती हैं।",
    },
  },
  {
    q: {
      en: "Do you offer refunds?",
      hi: "क्या रिफंड मिलता है?",
    },
    a: {
      en: "No — all payments are final and non-refundable, regardless of whether your reading has started. If a reading is delayed past its stated timeframe, message us on WhatsApp and we'll get it completed for you.",
      hi: "नहीं — सभी भुगतान अंतिम हैं और रिफंड नहीं होता, चाहे पाठन शुरू हुआ हो या नहीं। यदि पाठन तय समय से देर हो जाए, तो WhatsApp पर संदेश करें, हम इसे पूरा करेंगे।",
    },
  },
];
