/** The words of the page that presents the desk to a visitor (Promo.tsx), and of its FAQ, which page.tsx also gives to search
 *  engines. Every claim here is something the desk does; a price is never written here, it comes from lib/config.ts. */
import type { FaqItem } from "@/lib/faq";
import { DESK_PRICE as PRICE } from "@/lib/config";
import { TOOLS, VARGAS, type Two } from "./data";
import { DASHAS } from "./words";

/** Vimshottari and Jaimini's Chara stand in tools of their own. */
export const DASHA_COUNT = DASHAS.length + 2;
export const FACTS: Two[] = [
  { hi: `${TOOLS.length} टूल`, en: `${TOOLS.length} tools` }, { hi: `${VARGAS.length} वर्ग कुंडलियाँ`, en: `${VARGAS.length} vargas` }, { hi: "130 योग", en: "130 yogas" }, { hi: `${DASHA_COUNT} दशाएँ`, en: `${DASHA_COUNT} dashas` }, { hi: "हिंदी और English", en: "Hindi and English" },
];

/** What a client asks, and the page of the desk that is opened for it. `pic`: public/desk/<language>-<pic>.webp, 560 x 757 */
export const ASKED: Array<{ pic: string; q: Two; a: Two; alt: Two }> = [
  { pic: "ask", q: { hi: "शादी कब होगी?", en: "When will I marry?" }, alt: { hi: "विवाह का पेज, फ़ोन पर", en: "The marriage page on a phone" },
    a: { hi: "सातवाँ भाव, उसका स्वामी, शुक्र और गुरु, नवांश, मंगल दोष, केपी और आने वाली दशाएँ एक ही पेज पर। किससे सहारा है और किस पर ध्यान देना है, वजह के साथ।", en: "The 7th house and its lord, Venus and Jupiter, the navamsha, Mangal dosha, KP and the dashas ahead, all on one page. What supports it and what needs care, each with its reason." } },
  { pic: "dasha", q: { hi: "अभी कौन सी दशा चल रही है?", en: "Which dasha am I in?" }, alt: { hi: "विंशोत्तरी दशा, फ़ोन पर", en: "Vimshottari dasha on a phone" },
    a: { hi: `महादशा से प्राण दशा तक, किसी भी तारीख़ की। विंशोत्तरी के साथ योगिनी, अष्टोत्तरी, नारायण, चर और ${DASHA_COUNT - 5} और दशाएँ।`, en: `From mahadasha down to prana, for any date. Besides Vimshottari: Yogini, Ashtottari, Narayana, Chara and ${DASHA_COUNT - 5} more.` } },
  { pic: "sky", q: { hi: "यह साल कैसा रहेगा?", en: "How will this year be?" }, alt: { hi: "जन्म कुंडली के घेरे में गोचर, फ़ोन पर", en: "Transits around the birth chart on a phone" },
    a: { hi: "जन्म कुंडली के घेरे में किसी भी दिन का गोचर, पूरे महीने का गोचर कैलेंडर, साढ़े साती की तारीख़ें और ताजिक वर्षफल।", en: "The transits of any day around the birth chart, a transit calendar for the month, the dates of Sade Sati, and the Tajika year chart." } },
  { pic: "milan", q: { hi: "गुण कितने मिले?", en: "How many gunas match?" }, alt: { hi: "कुंडली मिलान, फ़ोन पर", en: "Matching on a phone" },
    a: { hi: "36 गुण, मंगल दोष, रज्जु, वेध और दोनों की दशा। 20 तक रिश्ते एक साथ, एक ही लिस्ट में। दूसरे का जन्म समय न पता हो, तो सिर्फ़ नक्षत्र, तारीख़ या नाम के अक्षर से भी।", en: "The 36 gunas, Mangal dosha, Rajju, Vedha and the dashas of both. Up to 20 proposals at once, in one list. If the other birth time is not known, the star, the date or the first letter of the name is enough." } },
  { pic: "muhurta", q: { hi: "मुहूर्त निकाल दीजिए", en: "Please find a muhurta" }, alt: { hi: "विवाह के मुहूर्त, फ़ोन पर", en: "Marriage dates on a phone" },
    a: { hi: "विवाह, गृह प्रवेश, वाहन और बाक़ी कामों की तारीख़ें, हर दिन के शुद्ध लग्न के समय के साथ। एक बटन से यही लिस्ट परिवार को WhatsApp पर।", en: "Dates for a marriage, a new home, a vehicle and other work, with the hours of a clean lagna on each day. One button sends the list to the family on WhatsApp." } },
  { pic: "report", q: { hi: "कुंडली बनाकर भेज दीजिए", en: "Please send me the kundli" }, alt: { hi: "PDF रिपोर्ट का पहला पेज, ऊपर ज्योतिषी का नाम", en: "The first page of the PDF report, with the astrologer's name on top" },
    a: { hi: "पेज आप चुनें, सलाह आप लिखें, सबसे ऊपर नाम आपका। पूरी PDF, या किसी भी कुंडली की इमेज, सीधे WhatsApp पर भेजें।", en: "You choose the pages, you write the advice, and your name stands on top. Send the whole PDF, or the picture of any chart, straight on WhatsApp." } },
];

export const EASE: Array<{ b: Two; t: Two }> = [
  { b: { hi: "पहले सार, फिर हिसाब", en: "The gist first, then the numbers" }, t: { hi: "हर टूल ऊपर कुछ लाइनों में बताता है कि इस कुंडली में ख़ास क्या है, और वजह भी। पूरी टेबल उसके नीचे।", en: "Each tool opens with a few lines on what stands out in this chart, and why. The full tables follow." } },
  { b: { hi: "शब्द दबाएँ, मतलब देखें", en: "Press a word, see its meaning" }, t: { hi: "जिस शब्द के नीचे बिंदु हैं उसे दबाएँ: वह क्या है, कैसे पढ़ते हैं, और इस कुंडली में उससे क्या निकला।", en: "Press any dotted word: what it is, how to read it, and what it comes to in this chart." } },
  { b: { hi: "तरीक़ा आपका", en: "Your own method" }, t: { hi: "दृक् या सूर्य सिद्धांत, अयनांश, राहु की स्थिति, सूर्योदय, दशा का साल, भाव चलित और जैमिनी के नियम एक बार चुन लें। डेस्क आपके तरीक़े से चलेगी।", en: "Choose once: drik or Surya Siddhanta, the ayanamsa, the node, sunrise, the dasha year, the bhava chalit and the Jaimini rules. The desk then works your way." } },
  { b: { hi: "NASA से मिलाया हुआ कैलकुलेशन", en: "Checked against NASA" }, t: { hi: "ग्रहों की स्थिति NASA JPL के डेटा से मिलाकर चेक की गई है। साल 1800 से 2399 तक की कुंडली बनती है।", en: "The positions of the grahas are checked against NASA JPL's figures. Charts can be cast from 1800 to 2399." } },
  { b: { hi: "जन्म दुनिया में कहीं का भी", en: "A birth anywhere in the world" }, t: { hi: "शहर चुनते ही उस तारीख़ का सही टाइम ज़ोन अपने आप लग जाता है, विदेश में घड़ी आगे-पीछे होने का भी।", en: "Choose the city and the right time zone of that date is set by itself, daylight saving included." } },
  { b: { hi: "क्लाइंट की कुंडलियाँ सेफ़", en: "Your clients' charts, kept safe" }, t: { hi: "1,000 तक कुंडलियाँ नोट और सलाह के साथ सेव करें। वे सिर्फ़ आपके अकाउंट में दिखती हैं और जब चाहें हटा सकते हैं।", en: "Save up to 1,000 charts with your notes and advice. They are shown only in your account, and you can delete them whenever you like." } },
];

const { intro, months, full, mark } = PRICE;
export const DESK_FAQ: FaqItem[] = [
  { q: { hi: "क्या कुछ इंस्टॉल करना पड़ता है?", en: "Do I have to install anything?" },
    a: { hi: "नहीं। डेस्क ब्राउज़र में खुलती है, फ़ोन पर भी और कंप्यूटर पर भी। एक ही अकाउंट से दोनों पर लॉगिन करें, सेव की हुई कुंडलियाँ दोनों जगह मिलेंगी।", en: "No. The desk opens in the browser, on a phone and on a computer. Log in on both with one account and your saved charts are there." } },
  { q: { hi: "ज्योतिष डेस्क का दाम कितना है?", en: "What does the desk cost?" },
    a: { hi: `पहले ${months} महीने ₹${intro} महीना, उसके बाद ₹${full} महीना। सारे ${TOOLS.length} टूल इसी में हैं, अलग से कोई टूल ख़रीदना नहीं पड़ता।`, en: `₹${intro} a month for the first ${months} months, then ₹${full} a month. All ${TOOLS.length} tools are in it; none is sold separately.` } },
  { q: { hi: "बंद करना हो तो?", en: "What if I want to stop?" },
    a: { hi: "एक-एक महीना करके ले सकते हैं: अगला महीना न लें तो कुछ नहीं कटता। ऑटो-पेमेंट तभी चलता है जब आप ख़ुद उसे चुनें, और उसे कभी भी बंद कर सकते हैं। दिया हुआ महीना पूरा चलता है, उसके पैसे वापस नहीं होते, इसलिए पहले एक महीना लेकर देख लें।", en: "You can take it one month at a time: if you do not take the next one, nothing is charged. Auto-payment runs only if you choose it, and you can stop it at any time. A paid month runs to its end and is not refunded, so try one month first." } },
  { q: { hi: "रिपोर्ट पर किसका नाम छपता है?", en: "Whose name is on the report?" },
    a: { hi: `सबसे ऊपर आपका नाम और कॉन्टैक्ट। पेजों के पीछे हल्का सा AstroShivanii रहता है। उसे हटाकर अपना नाम रखना हो या ख़ाली छोड़ना हो, तो एक बार ₹${mark}।`, en: `Your name and contact stand on top. A light AstroShivanii lies across the pages. To take it off, and put your own name there or nothing, pay ₹${mark} once.` } },
  { q: { hi: "मेरे क्लाइंट की जानकारी कौन देख सकता है?", en: "Who can see my clients' details?" },
    a: { hi: "सिर्फ़ आप, अपने अकाउंट से। कोई दूसरा अकाउंट उन्हें नहीं देख सकता, और हमारी टीम भी तभी देखती है जब आप मदद माँगें। एक या सारी कुंडलियाँ जब चाहें हटा दें।", en: "Only you, from your account. No other account can see them, and our team looks only when you ask for help. Delete one chart or all of them whenever you like." } },
  { q: { hi: "क्या पहले से सेव कुंडलियाँ यहाँ ला सकते हैं?", en: "Can I bring charts I have already saved?" },
    a: { hi: "हाँ, अगर वे .jhd फ़ाइलों में हैं। एक साथ कई फ़ाइलें चुनें, सब कुंडलियाँ डेस्क में आ जाएँगी। यहाँ से .jhd में वापस सेव भी कर सकते हैं।", en: "Yes, if they are .jhd files. Choose many at once and all the charts come in. You can save a chart back to .jhd too." } },
  { q: { hi: "कोई लिमिट है?", en: "Is there a limit?" },
    a: { hi: "एक अकाउंट में 1,000 कुंडलियाँ सेव होती हैं, और दिन में 1,500 कैलकुलेशन चलते हैं। एक ज्योतिषी के रोज़ के काम के लिए यह काफ़ी है।", en: "An account keeps 1,000 saved charts and can run 1,500 calculations a day. That is ample for one astrologer's daily work." } },
];
