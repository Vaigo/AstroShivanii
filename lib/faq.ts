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
      hi: "क्या शिवानी सच में हर कुंडली ख़ुद पढ़ती हैं?",
    },
    a: {
      en: "Yes. Every reading is prepared by Shivanii herself — shaped around your chart and your questions, never a recycled report, with no team of ghost readers.",
      hi: "हाँ। हर परामर्श शिवानी ख़ुद तैयार करती हैं — आपकी कुंडली और आपके सवालों के अनुसार। कोई दोहराई गई रिपोर्ट नहीं, किसी और का लिखा जवाब नहीं।",
    },
  },
  {
    q: {
      en: "I don't know my exact birth time. Can I still get a reading?",
      hi: "मुझे अपना सही जन्म समय नहीं पता। क्या फिर भी परामर्श मिल सकता है?",
    },
    a: {
      en: "Yes. Without a birth time we use a sunrise chart and clearly mark which parts of the reading are reliable and which are approximate — honest about accuracy, never guessing silently. For deep readings without birth time, the Bhrigu Nadi technique works especially well.",
      hi: "हाँ। जन्म समय के बिना हम सूर्योदय कुंडली का इस्तेमाल करते हैं और साफ़ बताते हैं कि परामर्श का कौन सा भाग भरोसेमंद है और कौन सा अंदाज़न। बिना जन्म समय के डिटेल्ड परामर्श के लिए भृगु नाड़ी तकनीक बहुत काम आती है।",
    },
  },
  {
    q: {
      en: "How is this different from astrology apps and chat platforms?",
      hi: "यह ज्योतिष ऐप्स और चैट प्लेटफ़ॉर्म से कैसे अलग है?",
    },
    a: {
      en: "Chat platforms charge per minute (₹10–₹50/min) and connect you to whoever is online. Here you get a flat price, an experienced, named astrologer, and a personal reading — not a rushed conversation against a running meter.",
      hi: "चैट प्लेटफ़ॉर्म हर मिनट (₹10–₹50/मिनट) चार्ज लेते हैं और जो भी ऑनलाइन हो उससे जोड़ देते हैं। यहाँ आपको फ़िक्स दाम, सालों के अनुभव वाली एक नामित ज्योतिषी और पर्सनल परामर्श मिलता है।",
    },
  },
  {
    q: {
      en: "How long does a reading take to arrive?",
      hi: "परामर्श मिलने में कितना समय लगता है?",
    },
    a: {
      en: "Written readings are delivered within 48 hours on WhatsApp or email (Ask Shivanii Directly within 24 hours). Live consultations are scheduled at a mutually convenient slot after booking.",
      hi: "लिखित परामर्श 48 घंटे के भीतर WhatsApp या ईमेल पर मिल जाता है (एक सवाल — 24 घंटे में)। लाइव परामर्श बुकिंग के बाद सुविधाजनक समय पर तय होता है।",
    },
  },
  {
    q: {
      en: "Which astrology system does Shivanii use?",
      hi: "शिवानी ज्योतिष का कौन सा तरीक़ा इस्तेमाल करती हैं?",
    },
    a: {
      en: "Classical Vedic astrology with the Lahiri ayanamsa (the Indian Government standard), supported by KP, Lal Kitab, and Bhrigu Nadi where the question calls for it. Calculations run on a high-precision astronomical engine — the same data quality used by professional observatories.",
      hi: "शास्त्रीय वैदिक ज्योतिष, लाहिरी अयनांश (भारत सरकार का मानक) के साथ — और जहाँ ज़रूरी हो वहाँ केपी, लाल किताब और भृगु नाड़ी। सारे कैलकुलेशन हाई-एक्यूरेसी इंजन पर होते हैं।",
    },
  },
  {
    q: {
      en: "Is the pricing really flat? No hidden charges?",
      hi: "क्या दाम सच में फ़िक्स है? कोई छिपा चार्ज नहीं?",
    },
    a: {
      en: "Yes — every reading has one flat price shown upfront (₹499–₹2,499). No per-minute meters, no upsells mid-conversation, no 'special puja' pressure at the end. Payment is secure, through an online payment gateway.",
      hi: "हाँ — हर परामर्श का एक फ़िक्स दाम पहले से दिखाया जाता है (₹499–₹2,499)। कोई हर मिनट का मीटर नहीं, कोई छिपा चार्ज नहीं, अंत में किसी 'विशेष पूजा' का दबाव नहीं।",
    },
  },
  {
    q: {
      en: "Will Shivanii scare me with doshas and demand expensive remedies?",
      hi: "क्या शिवानी दोष बताकर डराएंगी और महंगे उपाय बताएंगी?",
    },
    a: {
      en: "Never. No fear-selling is a core principle here. If a dosha exists in your chart, you'll get an honest explanation of what it actually means (most doshas are far less scary than the internet suggests) and simple, practical remedies — never a pressured sale.",
      hi: "कभी नहीं। डर बेचना नहीं — यह हमारा मूल सिद्धांत है। अगर कुंडली में कोई दोष है, तो आपको उसका ईमानदार अर्थ बताया जाएगा (ज़्यादातर दोष उतने डरावने नहीं होते जितना इंटरनेट बताता है) और आसान, प्रैक्टिकल उपाय।",
    },
  },
  {
    q: {
      en: "Can I get my reading in Hindi?",
      hi: "क्या मुझे परामर्श हिंदी में मिल सकता है?",
    },
    a: {
      en: "Of course — Hindi is Shivanii's first language and readings in Hindi are her specialty. English is fully available too. Choose whichever language you think and feel in.",
      hi: "बिलकुल — हिंदी शिवानी की मातृभाषा है और हिंदी में परामर्श उनकी विशेषता है। अंग्रेज़ी भी पूरी तरह मिलती है।",
    },
  },
  {
    q: {
      en: "What happens to my birth details? Are they private?",
      hi: "मेरी जन्म जानकारी का क्या होता है? क्या वह निजी रहती है?",
    },
    a: {
      en: "Your birth details are used only to prepare your reading. They are never sold, shared, or used for marketing. Card payments are handled entirely by a secure payment gateway — we never see or store card numbers.",
      hi: "आपकी जन्म जानकारी सिर्फ़ आपका परामर्श तैयार करने के लिए इस्तेमाल होती है। इसे कभी बेचा या साझा नहीं किया जाता। कार्ड पेमेंट पूरी तरह एक सुरक्षित payment gateway संभालता है।",
    },
  },
  {
    q: {
      en: "What if I'm not sure which reading to book?",
      hi: "अगर मुझे समझ नहीं आ रहा कि कौन सा परामर्श बुक करूं?",
    },
    a: {
      en: "Start with a free 10-minute discovery call on WhatsApp. Shivanii will listen to your situation and honestly tell you which reading fits — or whether you need one at all.",
      hi: "WhatsApp पर फ्री 10 मिनट की डिस्कवरी कॉल से शुरू करें। शिवानी आपकी स्थिति सुनकर ईमानदारी से बताएंगी कि कौन सा परामर्श आपके लिए सही रहेगा।",
    },
  },
  {
    q: {
      en: "Are the free tools really free? What's the catch?",
      hi: "क्या फ्री टूल असल में मुफ़्त हैं? इसमें क्या शर्त है?",
    },
    a: {
      en: "Really free — Kundli, Guna Milan, Rashifal, Tarot, Sade Sati and Numerology, with no sign-up and no limits. They run on the same calculation engine Shivanii uses. If a result raises questions, you can book a personal reading — that's the whole business model, openly stated.",
      hi: "असल में मुफ़्त — कुंडली, गुण मिलान, राशिफल, टैरो, साढ़े साती और अंक ज्योतिष, बिना रजिस्ट्रेशन के। ये वही कैलकुलेशन इंजन इस्तेमाल करते हैं जो शिवानी करती हैं।",
    },
  },
  {
    q: {
      en: "Do you offer refunds?",
      hi: "क्या रिफंड मिलता है?",
    },
    a: {
      en: "For Ask Shivanii Directly (₹499), yes: if her answer has not reached your WhatsApp within 24 hours of your payment, message us and you get the full amount back. All other payments are final and non-refundable, whether or not the reading has started. If another reading is delayed past its stated time, message us on WhatsApp and we'll get it completed for you.",
      hi: "“शिवानी जी से सीधे पूछें” (₹499) में हाँ: पेमेंट के 24 घंटे के भीतर जवाब आपके WhatsApp पर न पहुंचे, तो मैसेज करें और पूरा पैसा वापस मिलेगा। बाकी सभी पेमेंट अंतिम हैं और उनका रिफंड नहीं होता, चाहे परामर्श शुरू हुआ हो या नहीं। अगर कोई और परामर्श तय समय तक न मिले, तो WhatsApp पर मैसेज करें, हम उसे पूरा करेंगे।",
    },
  },
];
