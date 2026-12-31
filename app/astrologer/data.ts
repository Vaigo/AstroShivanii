/** Words, tools and types of the astrologer's desk. */
import type { IconName } from "@/components/Icon";
import { call } from "./desk";

export type Two = { hi: string; en: string };
export const GRAHAS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"] as const;
export type Graha = (typeof GRAHAS)[number];

export const GRAHA: Record<Graha, { hi: string; en: string; shortHi: string; shortEn: string; color: string; ink: string }> = {
  Sun: { hi: "सूर्य", en: "Sun", shortHi: "सू", shortEn: "Su", color: "#d9822b", ink: "#b35c00" },
  Moon: { hi: "चंद्र", en: "Moon", shortHi: "चं", shortEn: "Mo", color: "#9fb0c0", ink: "#4d6478" },
  Mars: { hi: "मंगल", en: "Mars", shortHi: "मं", shortEn: "Ma", color: "#c0392b", ink: "#a82a1c" },
  Mercury: { hi: "बुध", en: "Mercury", shortHi: "बु", shortEn: "Me", color: "#3f8f55", ink: "#23703b" },
  Jupiter: { hi: "गुरु", en: "Jupiter", shortHi: "गु", shortEn: "Ju", color: "#d3a21c", ink: "#8a6200" },
  Venus: { hi: "शुक्र", en: "Venus", shortHi: "शु", shortEn: "Ve", color: "#cf7fa6", ink: "#a13e70" },
  Saturn: { hi: "शनि", en: "Saturn", shortHi: "श", shortEn: "Sa", color: "#3c4a73", ink: "#2c3a66" },
  Rahu: { hi: "राहु", en: "Rahu", shortHi: "रा", shortEn: "Ra", color: "#75619a", ink: "#5d4785" },
  Ketu: { hi: "केतु", en: "Ketu", shortHi: "के", shortEn: "Ke", color: "#8d6b48", ink: "#6e4d2c" },
};

export const SIGNS: Two[] = [
  { hi: "मेष", en: "Aries" }, { hi: "वृषभ", en: "Taurus" }, { hi: "मिथुन", en: "Gemini" }, { hi: "कर्क", en: "Cancer" },
  { hi: "सिंह", en: "Leo" }, { hi: "कन्या", en: "Virgo" }, { hi: "तुला", en: "Libra" }, { hi: "वृश्चिक", en: "Scorpio" },
  { hi: "धनु", en: "Sagittarius" }, { hi: "मकर", en: "Capricorn" }, { hi: "कुंभ", en: "Aquarius" }, { hi: "मीन", en: "Pisces" },
];
export const SIGN_LORD: Graha[] = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];

/** Houses a graha aspects, counted from its own (the API's own table, nodes included). */
export const DRISHTI: Record<Graha, number[]> = {
  Sun: [7], Moon: [7], Mercury: [7], Venus: [7], Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9],
};

/** What each house is read for. */
export const HOUSE_MEANING: Two[] = [
  { hi: "शरीर, स्वभाव, आरंभ", en: "Body, nature, beginnings" },
  { hi: "धन, वाणी, परिवार", en: "Money, speech, family" },
  { hi: "भाई-बहन, साहस, छोटी यात्रा", en: "Siblings, courage, short trips" },
  { hi: "माता, घर, वाहन, सुख", en: "Mother, home, vehicles, comfort" },
  { hi: "संतान, बुद्धि, प्रेम, पढ़ाई", en: "Children, intellect, love, study" },
  { hi: "रोग, क़र्ज़, शत्रु, नौकरी", en: "Illness, debt, rivals, service" },
  { hi: "विवाह, साझेदारी", en: "Marriage, partnership" },
  { hi: "आयु, अचानक बदलाव, गुप्त बातें", en: "Longevity, sudden change, hidden things" },
  { hi: "भाग्य, पिता, धर्म, गुरु", en: "Fortune, father, dharma, teacher" },
  { hi: "कर्म, करियर, पद", en: "Work, career, position" },
  { hi: "लाभ, मित्र, इच्छा-पूर्ति", en: "Gains, friends, wishes" },
  { hi: "ख़र्च, विदेश, नींद, मोक्ष", en: "Expense, foreign lands, sleep, moksha" },
];

export const VARGAS: Array<{ id: string; hi: string; en: string; forHi: string; forEn: string; extra?: true }> = [
  { id: "D1", hi: "राशि", en: "Rashi", forHi: "पूरा जीवन", forEn: "The whole life" },
  { id: "D2", hi: "होरा", en: "Hora", forHi: "धन", forEn: "Wealth" },
  { id: "D3", hi: "द्रेष्काण", en: "Drekkana", forHi: "भाई-बहन, साहस", forEn: "Siblings, courage" },
  { id: "D4", hi: "चतुर्थांश", en: "Chaturthamsha", forHi: "घर, संपत्ति", forEn: "Home, property" },
  { id: "D7", hi: "सप्तांश", en: "Saptamsha", forHi: "संतान", forEn: "Children" },
  { id: "D9", hi: "नवांश", en: "Navamsha", forHi: "विवाह, धर्म", forEn: "Marriage, dharma" },
  { id: "D10", hi: "दशांश", en: "Dashamsha", forHi: "करियर, पद", forEn: "Career, position" },
  { id: "D12", hi: "द्वादशांश", en: "Dwadashamsha", forHi: "माता-पिता", forEn: "Parents" },
  { id: "D16", hi: "षोडशांश", en: "Shodashamsha", forHi: "वाहन, सुख", forEn: "Vehicles, comfort" },
  { id: "D20", hi: "विंशांश", en: "Vimshamsha", forHi: "उपासना", forEn: "Worship" },
  { id: "D24", hi: "चतुर्विंशांश", en: "Chaturvimshamsha", forHi: "विद्या", forEn: "Learning" },
  { id: "D27", hi: "भांश", en: "Bhamsha", forHi: "बल, कमज़ोरी", forEn: "Strength, weakness" },
  { id: "D30", hi: "त्रिंशांश", en: "Trimshamsha", forHi: "कष्ट", forEn: "Troubles" },
  { id: "D40", hi: "खवेदांश", en: "Khavedamsha", forHi: "मातृ पक्ष", forEn: "Mother's line" },
  { id: "D45", hi: "अक्षवेदांश", en: "Akshavedamsha", forHi: "पितृ पक्ष", forEn: "Father's line" },
  { id: "D60", hi: "षष्ट्यंश", en: "Shashtyamsha", forHi: "पूर्व कर्म", forEn: "Past karma" },
  { id: "D5", hi: "पंचांश", en: "Panchamsha", forHi: "यश, अधिकार", forEn: "Fame, authority", extra: true },
  { id: "D6", hi: "षष्ठांश", en: "Shashthamsha", forHi: "रोग, क़र्ज़", forEn: "Illness, debts", extra: true },
  { id: "D8", hi: "अष्टांश", en: "Ashtamsha", forHi: "अचानक घटनाएँ", forEn: "Sudden events", extra: true },
  { id: "D11", hi: "रुद्रांश", en: "Rudramsha", forHi: "संघर्ष, लाभ", forEn: "Struggle, gains", extra: true },
  { id: "D81", hi: "नव-नवांश", en: "Nava-navamsha", forHi: "नवांश का सूक्ष्म रूप", forEn: "Finer navamsha", extra: true },
  { id: "D108", hi: "अष्टोत्तरांश", en: "Ashtottaramsha", forHi: "धर्म, वंश", forEn: "Dharma, lineage", extra: true },
  { id: "D144", hi: "द्वादश-द्वादशांश", en: "Dwadasha-dwadashamsha", forHi: "माता-पिता का सूक्ष्म रूप", forEn: "Finer dwadashamsha", extra: true },
];

export type ToolId = string;
/** `do`: what it works out, short enough for one line on the first page; `what`: the whole of it. */
export interface Tool { id: ToolId; hi: string; en: string; doHi: string; doEn: string; whatHi: string; whatEn: string }
/** Grouped by the words an astrologer uses for the work, the most used first. `why`: a word or two beside the group's name. */
export const TOOL_GROUPS: Array<{ hi: string; en: string; icon: IconName; whyHi: string; whyEn: string; tools: Tool[] }> = [
  { hi: "कुंडली", en: "Chart", icon: "kundli", whyHi: "जन्म के समय", whyEn: "at birth", tools: [
    { id: "main", hi: "मुख्य कुंडली", en: "Main chart", doHi: "लग्न, नवांश, ग्रह और आज की स्थिति", doEn: "Lagna, navamsha, grahas and today", whatHi: "लग्न कुंडली, नवांश, ग्रह, विशेष लग्न, मैत्री और आज की स्थिति", whatEn: "Birth chart, navamsha, grahas, special lagnas, friendships and how things stand today" },
    { id: "varga", hi: "वर्ग कुंडलियाँ", en: "Vargas", doHi: "D-1 से D-144 तक 23 कुंडलियाँ", doEn: "23 charts, from D-1 to D-144", whatHi: "D-1 से D-144 तक 23 कुंडलियाँ, छह वर्ग कई तरीक़ों से, हर अंश के देवता, वैशेषिकांश और विंशोपक बल", whatEn: "All 23 charts from D-1 to D-144, six of them by several methods, the ruler of each part, Vaisheshikamsha and Vimshopaka strength" },
    { id: "yoga", hi: "योग", en: "Yogas", doHi: "130 योगों में से कौन बने, कब फल देंगे", doEn: "Which of 130 are formed", whatHi: "130 शास्त्रीय योगों में से कौन बने, किस ग्रह से, कितने बली और कब फल देंगे", whatEn: "Which of 130 classical yogas are formed, by which grahas, how strong, and when they give results" },
    { id: "shadbala", hi: "षड्बल और भाव बल", en: "Shadbala", doHi: "कौन सा ग्रह और भाव कितना बली", doEn: "How strong each graha and house is", whatHi: "हर ग्रह और भाव का बल, हर हिस्से के हिसाब के साथ, और किसकी दृष्टि किस पर कितनी है", whatEn: "The strength of each graha and house, part by part, and how strongly each graha aspects the others" },
    { id: "ashtak", hi: "अष्टकवर्ग", en: "Ashtakavarga", doHi: "हर राशि और भाव के बिंदु", doEn: "The points of each sign and house", whatHi: "हर ग्रह के बिंदु और सर्वाष्टकवर्ग, राशि और भाव से", whatEn: "Each graha's points and the sarvashtakavarga, by sign and house" },
    { id: "topic", hi: "सवाल से देखें", en: "Ask by question", doHi: "विवाह, नौकरी, धन, संतान, घर, विदेश", doEn: "Marriage, work, money, home", whatHi: "विवाह, नौकरी, धन, संतान, घर या विदेश: भाव, स्वामी, कारक, वर्ग, योग, दशा और गोचर एक ही पेज पर", whatEn: "Marriage, work, money, children, home or abroad: house, lord, karaka, varga, yogas, dasha and transit on one page" },
    { id: "numbers", hi: "सारे नंबर", en: "All the numbers", doHi: "अंश, वर्ग, बल, बिंदु, दशा एक पेज पर", doEn: "Degrees, strengths, dashas", whatHi: "जन्म कुंडली की हर गिनती टेबल में: अंश, चाल, 23 वर्ग, षड्बल, अष्टकवर्ग, विंशोपक, मैत्री, दृष्टि, स्फुट, सहम और 81 अंतर्दशाएँ। सब एक एक्सेल फ़ाइल में भी।", whatEn: "Every number of the birth chart in tables: degrees, speeds, 23 vargas, shadbala, ashtakavarga, vimshopaka, friendship, aspects, sphutas, sahams and 81 antardashas. All in one Excel file too." },
    { id: "special", hi: "विशेष अंश और तारे", en: "Special degrees", doHi: "गंडांत, पुष्कर, बाधक भाव, 36 सहम", doEn: "Gandanta, badhak, 36 sahams", whatHi: "इष्ट काल, भयात-भभोग, मृत्यु भाग, पुष्कर, गंडांत, योगी-अवयोगी, बाधक भाव, नौ तारा, स्फुट और जन्म के 36 सहम", whatEn: "Ishta kaal, mrityu bhaga, pushkara, gandanta, yogi and avayogi, the badhak house, the nine taras, sphutas and the 36 sahams of the birth" },
    { id: "two", hi: "दो कुंडलियाँ साथ", en: "Two charts together", doHi: "दो लोग या दो वर्ग आमने-सामने", doEn: "Two people, or two vargas", whatHi: "दो लोगों की कुंडलियाँ या एक के दो वर्ग आमने-सामने, या एक चक्र में: एक के ग्रह दूसरे के किस भाव में, और दोनों की दशा साथ", whatEn: "The charts of two people, or two vargas of one, side by side or in one wheel: whose graha falls in which house of the other, with both dashas" },
  ] },
  { hi: "दशा", en: "Dasha", icon: "clock", whyHi: "अभी क्या चल रहा है", whyEn: "what runs now", tools: [
    { id: "dasha", hi: "विंशोत्तरी दशा", en: "Vimshottari dasha", doHi: "महादशा से प्राण तक, किसी भी तारीख़ की", doEn: "Mahadasha to prana, for any date", whatHi: "महादशा से प्राण दशा तक, किसी भी तारीख़ की", whatEn: "From mahadasha to prana, for any date" },
    { id: "otherdasha", hi: "योगिनी और अन्य दशाएँ", en: "Other dashas", doHi: "अष्टोत्तरी, नारायण, आयु दशाएँ", doEn: "Narayana, Sudasa, ayur dashas", whatHi: "योगिनी, अष्टोत्तरी, कालचक्र, नारायण, सुदशा, दृग, मूल, शर्त वाली आठ दशाएँ और शूल जैसी सात आयु दशाएँ, विंशोत्तरी के साथ मिलाकर", whatEn: "Yogini, Ashtottari, Kalachakra, Narayana, Sudasa, Drig, Moola, the eight conditional dashas and seven ayur dashas such as Shoola, side by side with Vimshottari" },
    { id: "events", hi: "घटनाएँ और समय जाँच", en: "Events and birth time", doHi: "बीती घटनाओं से जन्म समय जाँचें", doEn: "Check a birth time by past events", whatHi: "जीवन की घटनाएँ लिखें, उस दिन की सब दशाएँ और गोचर साथ देखें, दशा प्रवेश कुंडली खोलें और जन्म समय जाँचें", whatEn: "Write down life events, see every dasha and transit of that day together, open the dasha pravesh chart and check the birth time" },
  ] },
  { hi: "गोचर और वर्षफल", en: "Transits and year", icon: "planet", whyHi: "अभी और आगे", whyEn: "now and ahead", tools: [
    { id: "gochar", hi: "गोचर", en: "Transits", doHi: "इस कुंडली पर आज या किसी दिन के ग्रह", doEn: "Any day's grahas over this chart", whatHi: "जन्म कुंडली पर आज या किसी भी दिन के ग्रह, और आगे के राशि बदलाव", whatEn: "Today's or any day's grahas over the birth chart, and the next sign changes" },
    { id: "sadesati", hi: "साढ़े साती और ढैया", en: "Sade Sati", doHi: "कब-कब लगेगी, हर चरण की तारीख़", doEn: "The dates of every phase", whatHi: "पूरे जीवन की साढ़े साती और ढैया, तीनों चरणों की तारीख़ों के साथ", whatEn: "Every Sade Sati and Dhaiya of the life, with the dates of each phase" },
    { id: "varsh", hi: "वर्षफल", en: "Varshphal", doHi: "किसी भी साल की ताजिक कुंडली", doEn: "The Tajika chart of any year", whatHi: "किसी भी साल की ताजिक कुंडली, जन्म के या अभी के शहर से: मुंथा, वर्षेश, तीनों बल, 36 सहम, मुद्दा दशा, त्रिपताकी, मासिक कुंडलियाँ और तिथि प्रवेश", whatEn: "Any year's Tajika chart, for the birth city or the present one: muntha, year lord, three strengths, 36 sahams, Mudda dasha, Tripataki, monthly charts and the tithi pravesha" },
    { id: "skymonth", hi: "गोचर कैलेंडर", en: "Transit calendar", doHi: "पूरे महीने के राशि बदलाव एक पेज पर", doEn: "A month of sign changes", whatHi: "पूरा महीना एक पेज पर: राशि बदलना, वक्री-मार्गी, अस्त-उदय, युति, जन्म के ग्रहों पर आना, और रोज़ का चंद्र बल", whatEn: "A whole month on one page: sign changes, retrograde and direct turns, combustion, conjunctions, touches on birth grahas, and each day's Moon" },
    { id: "skyfind", hi: "गोचर खोज", en: "Transit search", doHi: "कौन सा ग्रह कहाँ कब आएगा", doEn: "When a graha reaches a place", whatHi: "कोई ग्रह जन्म के ग्रह पर, किसी राशि, अंश या नक्षत्र में, या दूसरे ग्रह के साथ कब आएगा: आगे और पीछे की तारीख़ें, उस दिन की आयु और दशा के साथ", whatEn: "When a graha reaches a birth point, a sign, a degree, a star or another graha: the dates ahead and behind, with the age and the dasha of that day" },
    { id: "sudarshana", hi: "सुदर्शन चक्र", en: "Sudarshana chakra", doHi: "लग्न, चंद्र और सूर्य एक ही चक्र में", doEn: "Lagna, Moon and Sun in one wheel", whatHi: "लग्न, चंद्र और सूर्य की कुंडली एक चक्र में, हर साल और हर महीने के भाव के साथ", whatEn: "The charts from the lagna, the Moon and the Sun in one wheel, with the house of every year and month" },
    { id: "sbc", hi: "सर्वतोभद्र चक्र", en: "Sarvatobhadra", doHi: "किस ग्रह का वेध है, साथ में कोट चक्र", doEn: "Vedha today, and Kota chakra", whatHi: "81 खानों का चक्र: किसी भी दिन कौन सा ग्रह जन्म के तारे, नाम के अक्षर, राशि, तिथि और वार को वेध रहा है। साथ में कोट चक्र", whatEn: "The square of 81: which graha strikes the birth star, the name's letter, the sign, tithi and weekday on any day. With the Kota chakra" },
  ] },
  { hi: "मिलान और मुहूर्त", en: "Daily work", icon: "calendar", whyHi: "रोज़ का काम", whyEn: "matching, muhurta", tools: [
    { id: "today", hi: "आज का काम", en: "Today's work", doHi: "किसकी दशा बदली, किसका जन्मदिन", doEn: "Whose dasha changes, birthdays", whatHi: "आपकी सारी कुंडलियों में से किसकी महादशा या अंतर्दशा बदल रही है, किसका जन्मदिन है, किससे फिर बात करनी है, और शनि-गुरु के राशि बदलने से किस पर क्या असर", whatEn: "Among all your charts: whose mahadasha or antardasha changes, who has a birthday, whom to speak to again, and whom the next move of Saturn and Jupiter touches" },
    { id: "milan", hi: "कुंडली मिलान", en: "Matching", doHi: "36 गुण और दोष, कई रिश्ते साथ", doEn: "36 gunas, many at once", whatHi: "दो सेव कुंडलियों से, एक के 20 तक रिश्तों से एक साथ, या सिर्फ़ नक्षत्र, तारीख़ या नाम के अक्षर से: 36 गुण, मंगल दोष, रज्जु, वेध और दोनों की दशा", whatEn: "From two saved charts, one person with up to 20 proposals at once, or from the star, the date or the name's letter alone: 36 gunas, Mangal dosha, Rajju, Vedha and both dashas" },
    { id: "muhurta", hi: "मुहूर्त", en: "Muhurta", doHi: "विवाह, गृह प्रवेश, वाहन की तारीख़ें", doEn: "Marriage, new home, vehicle", whatHi: "विवाह, गृह प्रवेश, वाहन और बाक़ी कामों की तारीख़ें, उस दिन का सही लग्न, और किसी भी समय की पूरी जाँच", whatEn: "Dates for marriage, a new home, a vehicle and other work, the right lagna of the day, and a full check of any moment" },
    { id: "panchang", hi: "पंचांग", en: "Panchang", doHi: "तिथि, नक्षत्र, चौघड़िया, होरा", doEn: "Tithi, nakshatra, choghadiya, hora", whatHi: "किसी भी शहर का पूरा दिन एक पट्टी में, चौघड़िया, होरा और गौरी पंचांग, और पूरे महीने का पंचांग ग्रहों के साथ", whatEn: "The whole day of any city in one strip, with choghadiya, hora and Gowri panchang, and the whole month with the grahas" },
    { id: "post", hi: "आज की पोस्ट", en: "Post of the day", doHi: "आपके नाम से पंचांग की इमेज", doEn: "A panchang under your name", whatHi: "आज के पंचांग, राहु काल और गोचर की इमेज, आपकी फ़ोटो, नाम और नंबर के साथ: WhatsApp स्टेटस और ग्रुप के लिए", whatEn: "A picture of the day's panchang, Rahu kaal and transits with your photo, name and number, for your WhatsApp status and groups" },
    { id: "prashna", hi: "प्रश्न कुंडली", en: "Prashna", doHi: "सवाल की घड़ी की कुंडली से जवाब", doEn: "The moment of the question", whatHi: "सवाल की घड़ी की कुंडली 12 विषयों पर: इत्थशाल और बाक़ी ताजिक योग, चंद्र का रास्ता और जवाब की वजह", whatEn: "The chart of the moment a question is asked, on 12 subjects: ithasala and the other Tajika yogas, the Moon's path and the reason for the answer" },
    { id: "eclipse", hi: "ग्रहण", en: "Eclipses", doHi: "तारीख़, सूतक और राशियों का फल", doEn: "Dates, sutak and the result by sign", whatHi: "सूर्य और चंद्र ग्रहण की तारीख़ें, आपके शहर में दिखने का समय, सूतक, जन्म कुंडली पर असर और बारह राशियों का फल", whatEn: "Solar and lunar eclipses: when your city sees them, the sutak, what they touch in the birth chart, and the result for all twelve signs" },
    { id: "report", hi: "PDF रिपोर्ट", en: "PDF report", doHi: "पूरी कुंडली आपके अपने नाम से", doEn: "The whole kundli in your own name", whatHi: "अपने नाम से छपने वाली पूरी कुंडली: पेज चुनें, सलाह लिखें, PDF सेव करें", whatEn: "The whole kundli under your own name: choose pages, write advice, save the PDF" },
    { id: "settings", hi: "सेटिंग", en: "Settings", doHi: "अयनांश, राहु-केतु, सूर्योदय, स्टाइल", doEn: "Ayanamsa, nodes, sunrise", whatHi: "अपना तरीक़ा चुनें: अयनांश, राहु-केतु, सूर्योदय, दशा का साल, भाव चलित, जैमिनी के नियम, वर्ग का तरीक़ा और कुंडली का स्टाइल", whatEn: "Choose your own method: ayanamsa, nodes, sunrise, dasha year, bhava chalit, Jaimini rules, varga methods and chart style" },
  ] },
  { hi: "दूसरी पद्धतियाँ", en: "Other systems", icon: "book", whyHi: "केपी, जैमिनी", whyEn: "KP, Jaimini", tools: [
    { id: "kp", hi: "केपी", en: "KP", doHi: "उप स्वामी, कार्येश, 1 से 249 प्रश्न", doEn: "Sub lords, horary 1 to 249", whatHi: "भाव, उप स्वामी, चार स्तर के कार्येश, शासक ग्रह और 1 से 249 अंक की प्रश्न कुंडली", whatEn: "Cusps, sub lords, four-level significators, ruling planets and the horary chart of a number from 1 to 249" },
    { id: "jaimini", hi: "जैमिनी", en: "Jaimini", doHi: "चर कारक, आरूढ़, अर्गला, चर दशा", doEn: "Karakas, arudhas, Chara dasha", whatHi: "चर कारक, कारकांश, भावों और ग्रहों के आरूढ़, अर्गला, राशि दृष्टि और चर दशा", whatEn: "Chara karakas, karakamsha, the arudhas of houses and grahas, argala, rasi drishti and Chara dasha" },
    { id: "lalkitab", hi: "लाल किताब", en: "Lal Kitab", doHi: "फल, उपाय, ऋण और वर्ष कुंडली", doEn: "Readings, remedies, debts", whatHi: "लाल किताब की कुंडली, हर ग्रह का फल और उपाय, ऋण, 35 साल का चक्र और 120 साल तक की वर्ष कुंडली", whatEn: "The Lal Kitab chart, each graha's reading and remedies, debts, the 35-year cycle and year charts up to 120" },
    { id: "medini", hi: "मेदिनी", en: "Medini", doHi: "देश या शहर का साल, राजा-मंत्री", doEn: "The year of a country or city", whatHi: "किसी देश या शहर का साल: नव संवत्सर, संक्रांति, अमावस्या-पूर्णिमा और बड़े ग्रहों की कुंडलियाँ, वर्ष के राजा-मंत्री, और किसी घटना की अपनी कुंडली", whatEn: "The year of a country or a city: charts of the new year, the sankrantis, the Moons and the slow grahas, the king and officers of the year, and the chart of an event" },
  ] },
];
export const TOOLS: Tool[] = TOOL_GROUPS.flatMap((g) => g.tools);

export const YOGA_HI: Record<string, string> = {
  Vishkambha: "विष्कुंभ", Priti: "प्रीति", Ayushman: "आयुष्मान", Saubhagya: "सौभाग्य", Shobhana: "शोभन", Atiganda: "अतिगंड", Sukarma: "सुकर्मा",
  Dhriti: "धृति", Shula: "शूल", Ganda: "गंड", Vriddhi: "वृद्धि", Dhruva: "ध्रुव", Vyaghata: "व्याघात", Harshana: "हर्षण", Vajra: "वज्र",
  Siddhi: "सिद्धि", Vyatipata: "व्यतीपात", Variyan: "वरीयान", Parigha: "परिघ", Shiva: "शिव", Siddha: "सिद्ध", Sadhya: "साध्य", Shubha: "शुभ",
  Shukla: "शुक्ल", Brahma: "ब्रह्म", Indra: "इंद्र", Vaidhriti: "वैधृति",
};
export const KARANA_HI: Record<string, string> = {
  Bava: "बव", Balava: "बालव", Kaulava: "कौलव", Taitila: "तैतिल", Taitula: "तैतिल", Gara: "गर", Garaja: "गर", Vanija: "वणिज", Vishti: "विष्टि (भद्रा)",
  Shakuni: "शकुनि", Chatushpada: "चतुष्पद", Naga: "नाग", Kimstughna: "किंस्तुघ्न",
};
export const VARA_HI: Record<string, string> = {
  Sunday: "रविवार", Monday: "सोमवार", Tuesday: "मंगलवार", Wednesday: "बुधवार", Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार",
};

export interface Period { lord: Graha; start: string; end: string; start_time: string; end_time: string; years: number; antardashas?: Period[] }
export interface Star { name: string; name_hi: string; lord: Graha; pada: number }
/** A point of the sky: where it stands, without any reading. */
export interface Spot { longitude: number; sign_index: number; degrees: number; dms: string; nakshatra: Star }
export type Relation = "own" | "great_friend" | "friend" | "neutral" | "enemy" | "great_enemy";
export interface PlanetRow {
  sign_index: number; house: number; chalit: number; degrees: number; dms: string; retrograde: boolean; speed: number; latitude: number;
  nakshatra: Star; avastha: { age: string; alertness: string; mood: string; activity: string };
  is_exalted: boolean; is_debilitated: boolean; is_own_sign: boolean; is_mool_trikona: boolean; is_combust: boolean; is_vargottama: boolean;
}
export interface ChartData {
  tz: number; ayanamsa: number;
  /** Set only on a chart turned to another house (turn.ts): the chart as it was, counted from the birth lagna. */
  born?: ChartData;
  lagna: { sign_index: number; degrees: number; dms: string; nakshatra: Star };
  planets: Record<Graha, PlanetRow>;
  points: Array<Spot & { id: string; kind: "lagna" | "upagraha"; hi: string; en: string; house: number }>;
  friendship: Partial<Record<Graha, Partial<Record<Graha, { natural: number; temporal: number; compound: Relation }>>>>;
  vimshopaka: Record<Graha, { scores: Record<string, number>; amsas: Record<string, number> }>;
  relations: Record<string, Record<Graha, Relation>>;
  vargas: Record<string, { lagna: number; planets: Record<Graha, number> }>;
  dasha: { balance: { lord: Graha; years: number; months: number; days: number }; maha: Period[] };
  panchang: {
    tithi: { /** 1 to 30 */ number: number; name: string; name_hi: string; paksha: string }; nakshatra: { name: string; name_hi: string; pada: number };
    yoga: { name: string }; karana: { name: string }; vara: { name: string }; masa: { name: string; name_hi: string; adhika?: boolean };
    sun_rise: string; sun_set: string;
  };
  /** The graha that rules each limb of the birth panchang; a fixed karana has none. */
  limb_lords: { tithi: Graha; yoga: Graha; karana: Graha | null; hora: Graha };
  karakas: Partial<Record<Graha, Two>>;
  /** Bhava chalit by the chosen system (or equal, near the poles). */
  bhavas: { system: DeskOptions["chalit"]; rows: Array<Record<"start" | "middle" | "end", { sign_index: number; dms: string }>> };
}

/** What the astrologer has chosen for the whole desk. */
export interface DeskOptions {
  ayanamsa: string; ayanamsa_value: number | null; node: "true" | "mean"; positions: "apparent" | "true" | "surya"; sunrise: "drik" | "hindu" | "disc_center";
  dasha_year: string; ashtakavarga: "parashara" | "varahamihira"; chalit: "equal" | "sripati" | "placidus";
  karakas: 8 | 7; arudha_lord: string; arudha_exception: boolean; chara_lord: string; chara_cycle: "repeat" | "complement12"; chara_exalted: boolean; chara_first: "next_sign" | "own_sign";
  d2: string; d3: string; d9: string; d10: string; d30: string; d60: string; chart: "north" | "south" | "east";
}

/** Something that happened in the client's life: `kind` is a key of EVENT (words.ts). */
export interface LifeEvent { date: string; kind: string; note: string }

export interface Client { id: string; name: string; dob: string; tob: string; place: string; lat: number; lon: number; tz: number; timezone?: string | null; note: string; advice?: string; events?: LifeEvent[]; /** when to speak to them again, "" = not set */ remind_on?: string; remind_for?: string }

/** Shown until the astrologer saves someone, and never saved: two made-up births and two public ones every astrologer knows. */
export const SAMPLE_CLIENTS: Client[] = [
  { id: "s1", name: "उदाहरण वर", dob: "1990-08-15", tob: "10:30", place: "Lucknow, Uttar Pradesh", lat: 26.8467, lon: 80.9462, tz: 5.5, note: "" },
  { id: "s4", name: "उदाहरण कन्या", dob: "1993-07-10", tob: "22:15", place: "Jaipur, Rajasthan", lat: 26.9124, lon: 75.7873, tz: 5.5, note: "" },
  { id: "s2", name: "महात्मा गांधी", dob: "1869-10-02", tob: "07:12", place: "Porbandar, Gujarat", lat: 21.6417, lon: 69.6293, tz: 4.6419, note: "" },
  { id: "s3", name: "स्वामी विवेकानंद", dob: "1863-01-12", tob: "06:33", place: "Kolkata, West Bengal", lat: 22.5726, lon: 88.3639, tz: 5.8909, note: "" },
];

/* ── the other tools' answers ── */
export interface Hit { on: Graha | "Lagna"; house: number; orb: number }
export interface GocharRow extends Spot {
  retrograde: boolean; speed: number; from_lagna: number; from_moon: number; good: boolean; vedha_by: Graha[];
  murti: "gold" | "silver" | "copper" | "iron" | null; tara: string; sav: number; bav?: number; kakshya?: { lord: Graha | "Ascendant"; point: boolean };
  entered: string | null; leaves: string | null; hits: Hit[];
}
export interface GocharEvent { kind: "sign" | "retro" | "direct"; planet: Graha; at: string; sign_index: number; from_lagna: number; from_moon: number }
export interface GocharData { at: string; planets: Record<Graha, GocharRow>; events: GocharEvent[] }
export interface Spell {
  name: "sadesati" | "dhaiya4" | "dhaiya8"; start: string; end: string; from_birth: boolean;
  parts: Array<{ phase: number; sign_index: number; start: string; end: string; house: number; bav: number; sav: number }>;
}
export interface SadeSatiData { moon_sign: number; lagna_sign: number; saturn: { sign_index: number; house: number; dignity: string; rules: number[] }; spells: Spell[] }
export interface BalRow {
  sthana_bala: number; sthana_parts: Record<string, number>; dig_bala: number; kaal_bala: number; kaal_parts: Record<string, number>;
  chesta_bala: number; chesta_counted: boolean; naisargika_bala: number; drik_bala: number; total_virupas: number; total_rupas: number;
  minimum_required: number; percent_strength: number; ishta_phala: number; kashta_phala: number;
}
export interface BalData {
  shadbala: Record<string, BalRow>; lords: Record<string, Graha>;
  bhava_bala: Array<{ house: number; sign_index: number; lord: Graha; lord_bala: number; dig_bala: number; drik_bala: number; total_virupas: number; total_rupas: number }>;
  /** Percent of a full aspect each graha gives, on every graha and on every house. */
  aspects: Record<"grahas" | "houses", Array<{ on: Graha | number; from: Record<Graha, number | null> }>>;
}
export type Giver = Graha | "Ascendant";
export interface AshtakData {
  signs: Record<string, number>; sav: number[];
  bav: Record<string, { points: number[]; givers: Record<string, number[]>; trikona: number[]; reduced: number[]; pinda: { rashi_pinda: number; graha_pinda: number; sodhya_pinda: number } }>;
}
export interface CharaPeriod { sign_index: number; years?: number; lord?: string; cycle?: number; start_time: string; end_time: string; antardashas?: CharaPeriod[] }
export interface JaiminiData {
  lagna: number; signs: Record<Graha, number>; navamsa: Record<Graha, number>; navamsa_lagna: number; atmakaraka: Graha; karakamsha: number;
  karakas: Record<string, Array<{ karaka: string; karaka_hi: string; meaning: string; meaning_hi: string; planet: Graha; dms: string; score: number; degree_gap_to_next: number | null; sign_index: number; house: number }>>;
  padas: Array<{ label: string; of_house: number; sign_index: number; house: number; lord_used: Graha }>;
  graha_padas: Array<{ graha: Graha; of: number; sign_index: number }>;
  drishti: Record<string, number[]>; argala: Record<string, Array<{ from: number; by: Graha[]; against: number; stopped_by: Graha[] }>>;
  chara: { char_dasha: CharaPeriod[] };
}
interface Manglik { has_mangal_dosha: boolean; manglik_from_lagna: boolean; manglik_from_moon: boolean; mars_house: number; mars_house_from_moon: number; mars_sign_index: number; cancellations: string[]; cancellations_hi: string[] }
type Koota = { score: number; max: number } & Record<string, unknown>;
export interface MilanData {
  full: { ashtakoot: Record<string, Koota> & { total: number; verdict: string; verdict_hi: string }; mangal_dosha: { person1: Manglik; person2: Manglik; mutual_cancellation: boolean } };
  rajju: { person1_rajju_group: number; person2_rajju_group: number; rajju_dosha: boolean; vedha_dosha: boolean };
  papa: { person1: { papa_score: number; malefic_placements: Array<{ planet: Graha; house: number }> }; person2: { papa_score: number; malefic_placements: Array<{ planet: Graha; house: number }> } };
}
/** One of those proposed, as the table shows them; `rajju`: 1 to 5, from the feet to the head. */
interface Side { star: number; sign_index: number; rajju: number; papa: number; mangal: Pick<Manglik, "has_mangal_dosha" | "manglik_from_lagna" | "manglik_from_moon"> }
export type Proposed = Side & { ashtakoot: MilanData["full"]["ashtakoot"]; rajju_dosha: boolean; vedha_dosha: boolean };
export interface MilanManyData { one: Side; others: Proposed[] }
export interface VarshData {
  year: number; age: number; at: string; tz: number; day_chart: boolean; lagna: Spot; natal_lagna: number; natal: Record<Graha, number>;
  planets: Record<Graha, Spot & { retrograde: boolean; house: number }>;
  muntha: { sign_index: number; house: number; house_from_birth_lagna: number; lord: Graha };
  year_lord: Bearer & { by_aspect: boolean }; bearers: Bearer[];
  bala: Record<string, { pancha: { kshetra: number; uchcha: number; hadda: number; drekkana: number; navamsha: number; total: number; label: string }; dwadasha: number; harsha: { place: number; sign: number; gender: number; time: number; total: number } }>;
  sahams: SahamRow[];
  mudda: Array<{ planet: Graha; start_date: string; end_date: string; duration_days: number }>;
  patyayini: Array<{ lord: Graha | "Lagna"; start_time: string; end_time: string; days: number; degrees: number }>;
  months: Array<{ at: string; lagna: number; planets: Record<Graha, number> }>;
  /** the grahas walked on from their birth signs by the running year of life, and who strikes the Moon and the year lagna */
  tripataki: { running: number; signs: Record<Graha, number>; strikes: Record<"Lagna" | "Moon", Graha[]>; beside: Record<"Lagna" | "Moon", Graha[]> };
}
export type SahamRow = Spot & { id: string; house: number };
export interface Bearer { role: string; role_hi: string; planet: Graha; house: number; aspects: boolean; bala: number }

/* ── yogas, the other dashas, KP, panchang ── */
export interface Yoga { id: string; group: string; tone: "good" | "mixed" | "hard"; popular: boolean; hi: string; en: string; rule_hi: string; rule_en: string; result_hi: string; result_en: string }
export interface FoundYoga extends Yoga { silent: boolean; hits: Array<{ form: Two | null; makers: Graha[] }> }
export interface Standing { level: "strong" | "fair" | "weak"; why: string[]; house: number; sign_index: number; percent: number | null }
export interface YogaData { groups: Array<Two & { id: string }>; planets: Record<Graha, Standing>; found: FoundYoga[]; absent: Yoga[] }

/** One varga read as a chart of its own (workbench/varga). */
export interface VargaSpot { sign_index: number; degrees: number; dms: string; house: number; part: number; ruler: (Two & { gentle?: boolean }) | null; same_sign: boolean }
export interface VargaData {
  varga: number; lagna: VargaSpot; planets: Record<Graha, VargaSpot & Standing & { retrograde: boolean; relation: Relation }>; groups: Array<Two & { id: string }>; found: FoundYoga[];
  ashtak: Pick<AshtakData, "sav" | "bav">; at: string; sky: Record<Graha, { retrograde: boolean; sign_index: number; house: number; varga: { sign_index: number; dms: string; house: number; leaves: string | null } }>;
}

export interface DashaBit { lord?: Graha; sign?: number; start_time: string; end_time: string; years: number; antardashas?: DashaBit[] }
export interface OneDasha { by: "graha" | "sign"; applies: boolean | null; total?: number; direct?: boolean; deha?: number; jiva?: number; full_years?: number; first?: number; shri_sign?: number; arudha?: number; brahma?: { planet: Graha; sign: number }; periods: DashaBit[] }
/** Vimshottari from another star. */
export interface VimFrom { tz: number; star: { name: string; name_hi: string }; periods: DashaBit[] }
export interface OtherDashaData { tz: number; dashas: Record<string, OneDasha> }

export interface KpPoint { longitude: number; sign_index: number; degrees: number; lords: Graha[] }
export interface KpTopic { id: string; cusp: number; give: number[]; deny: number[]; decider: Graha; for: number[]; against: number[]; givers: Graha[] }
export interface KpRuling { rows: Array<{ id: string; planet: Graha }>; moon: KpPoint; lagna: KpPoint; retrograde: Graha[]; agents: Record<"Rahu" | "Ketu", Graha[]> }
export interface KpSub { number: number; from: string; to: string; sub: Graha; before: Graha; after: Graha }
export interface KpTables {
  cusps: KpPoint[]; planets: Record<Graha, KpPoint & { retrograde: boolean; house: number; signifies: number[][]; agents: Graha[] }>;
  houses: Graha[][][]; topics: KpTopic[]; ruling: KpRuling;
}
export interface KpData extends KpTables { ayanamsa: number; lagna_sub: KpSub; dasha: Period[] }
export interface KpNumberData extends KpTables { number: { number: number; start: number; end: number; sign_index: number; star: Graha; sub: Graha } }

export interface Stretch { start: string; end: string }
export interface Limb extends Stretch { index: number }
export interface Named extends Stretch { id: string }
export interface DayRow {
  date: string; tz: number; weekday: number; sunrise: string; sunset: string; next_sunrise: string;
  tithi: Limb[]; nakshatra: Limb[]; yoga: Limb[]; karana: Limb[]; moon_sign: Limb[]; masa: number; masa_amanta: number; adhika: boolean; yogas: Named[]; marks: Named[];
}
export interface Festival { date: string; name: string; name_hi: string; major: boolean }
export interface Samvat { vikram: number; shaka: number; samvatsara: number }
export interface DayData extends DayRow {
  moonrise: string | null; moonset: string | null; samvat: Samvat; windows: Named[];
  choghadiya: Array<Stretch & { name: string; lord: Graha }>; gowri: Array<Stretch & { name: string; good: boolean }>; hora: Array<Stretch & { planet: Graha }>; muhurta: Array<Stretch & { name: string; good: boolean }>;
  lagna: Array<Stretch & { sign_index: number }>; planets: Record<Graha, Spot & { retrograde: boolean }>; festivals: Festival[];
}
export interface MonthData { month: string; samvat: Samvat; days: Array<DayRow & { planets: Record<Graha, number> }>; festivals: Festival[] }

/* ── the day's work ── */
export interface TodayChange { id: string; kind: "maha" | "antar" | "birthday" | "remind"; at: string; was?: [Graha, Graha]; now?: [Graha, Graha]; until?: string; age?: number }
interface SeenFrom { house: number; good?: boolean; spell?: string | null }
export interface TodayTurn { planet: "Saturn" | "Jupiter"; from: number; sign: number; at: string; until: string | null; charts: Array<{ id: string; was: SeenFrom; now: SeenFrom }> }
export interface TodayData { at: string; from: string; to: string; charts: number; sky: TodayTurn[]; changes: TodayChange[] }

/* ── Lal Kitab, muhurta, prashna ── */
export interface LkState {
  house: number; with: Graha[]; pakka: boolean; own: boolean; exalted: boolean; debilitated: boolean; asleep: boolean; firm: boolean; kind: boolean; wakes_at: number;
  looks: Array<{ house: number; percent: number; planets: Graha[] }>; seen_by: Array<{ planet: Graha; percent: number }>;
}
export interface LkChart {
  houses: Record<Graha, number>; planets: Record<Graha, LkState>; sleeping_houses: Array<{ house: number; wake: Graha }>; teva: Array<{ id: string; planets: Graha[] }>;
  acting: Array<{ planets: Graha[]; as: string; house: number }>; companions: Array<{ planets: Graha[] }>; readings: Record<Graha, Two & { remedies: Two[]; avoid: Two | null }>;
}
export interface LkPeriod { planet: Graha; round: number; from_age: number; to_age: number; parts: Graha[]; start: string; end: string }
export interface LkData extends LkChart {
  debts: Array<{ id: string; harmed: Graha; by: Graha[] }>; charity: Array<{ id: string; planets: Graha[] }>; cycle: LkPeriod[]; running_year: number;
  now: Array<{ planet: Graha; house: number; reason: string; reason_hi: string }>;
}
export interface LkYear extends LkChart { year: number; start: string; end: string }

export type Level = "good" | "warn" | "bad";
export interface MuhurtaCheck {
  id: string; level: Level; kind?: string | number | null; want?: number; index?: number; group?: string; planets?: Graha[]; planet?: Graha; person?: number; house?: number; lords?: Graha[]; name?: string | null; sign?: number; whose?: "lagna" | "moon"; heavy?: boolean;
}
export interface MuhurtaRow { date: string; weekday: number; tithi: number; nakshatra: number; score: number; weak: string[]; people: Array<{ tara: number; moon_house: number }>; /** what refuses the whole day */ shut: string[]; /** its cleanest lagnas */ hours: Array<Stretch & { sign_index: number; minutes: number }> }
export interface MuhurtaDates {
  dates: MuhurtaRow[]; /** the next best, each lacking something */ more: MuhurtaRow[]; closed: Array<{ kind: string; from: string; to: string }>;
  people: Array<{ in_8th: Graha[]; in_4th: Graha[]; sade_sati: boolean; dhaiya: boolean; refused: Array<{ lords: Graha[]; from: string; to: string }> }>;
}
export interface MuhurtaPiece extends Stretch { sign_index: number; verdict: "best" | "fair" | "bad"; bad: string[]; warn: string[]; middle: string; minutes: number }
export interface MuhurtaDay { date: string; weekday: number; sunrise: string; sunset: string; next_sunrise: string; shut: MuhurtaCheck[]; lagnas: Array<Stretch & { sign_index: number }>; pieces: MuhurtaPiece[] }
export interface MuhurtaMoment { verdict: "best" | "fair" | "bad"; groups: Record<string, MuhurtaCheck[]>; lagna: Spot; navamsha: number; planets: Record<Graha, { sign_index: number; house: number; retrograde: boolean }> }

export interface PrashnaStep { id: string; tone: "good" | "bad" | "mixed"; planets: Graha[] }
export interface PrashnaLink { planets: [Graha, Graha]; look: "together" | "friend" | "enemy" | null; gap: number; orb: number; kind: "ithasala" | "ishrafa" | "coming" | "far" | "none"; exact: string | null }
export interface PrashnaMeet { planet: Graha; look: "together" | "friend" | "enemy"; at: string }
interface Side { house: number; good: string[]; bad: string[]; score: number }
export interface PrashnaData {
  topic: string; number: number | null; answer: string; lagna: Spot; planets: Record<Graha, Spot & Side & { retrograde: boolean }>;
  moon: { enters: string; leaves: string; past: PrashnaMeet[]; next: PrashnaMeet[] }; sphutas: Record<string, Spot>; gulika: Spot;
  house?: number; me?: Graha; it?: Graha; steps?: PrashnaStep[]; links?: PrashnaLink[]; around?: Record<"lagna" | "matter", Array<{ planet: Graha; look: string; tone: "good" | "bad"; lord: boolean }>>;
  signs?: Array<{ id: string; tone: "good" | "bad" }>; roles?: Array<{ id: string; house: number; lord: Graha; planets: Graha[] }>; sides?: Array<Side & { id: "me" | "other"; lord: Graha }>;
  own_people?: boolean; place?: string; direction?: number; direction_by?: "moon" | "lagna";
}

/* ── special degrees, life events, Sudarshana, Sarvatobhadra ── */
export type Body = Graha | "Lagna" | "Mandi" | "Gulika";
export interface SpecialRow extends Spot {
  house: number; pushkara_navamsha: boolean; pushkara_bhaga: boolean; /** degrees from the junction */ gandanta: number | null; gandmool: boolean;
  mrityu?: { degree: number; gap: number; inside: boolean }; retrograde?: boolean; combust?: boolean; marana?: boolean;
}
export interface CountedStar { id: string; count: number; star28: number; star27: number | null }
export interface SpecialData {
  ghatis: number; passed: number; whole: number; rows: Record<Body, SpecialRow>; marana_houses: Record<Graha, number>;
  wars: Array<{ pair: [Graha, Graha]; gap: number; ahead: Graha; north: Graha }>;
  yogi: { point: Spot; yogi: Graha; sahayogi: Graha; avayogi_point: Spot; avayogi: Graha };
  far: Record<"Lagna" | "Moon", { navamsha_64: number; drekkana_22: number }>;
  stars: { moon: number; lagna: number; natal: Record<Graha, number>; now: Record<Graha, number>; taras: string[]; counted: Record<"moon" | "lagna", CountedStar[]> };
  sphutas: Record<string, Spot & { navamsha: number }>; day: boolean; sahams: SahamRow[];
}
export interface Run { lord?: Graha; sign?: number; sign_index?: number; start: string; end: string }
export interface EventRow {
  date: string; before_birth: boolean; age?: number; vimshottari?: Array<Run & { lord: Graha }>; others?: Record<string, Run[]>; sudarshana?: { year_house: number; month_house: number } | null;
  sky?: Record<Graha, { sign_index: number; from_lagna: number; from_moon: number; retrograde: boolean }>; both_from_lagna?: number[]; both_from_moon?: number[];
}
export interface EventsData { lagna: number; moon: number; events: EventRow[] }
interface Turn { minutes: number; sign: number }
export interface TimeCheckData {
  edges: Array<{ varga: number; sign: number; before: Turn | null; after: Turn | null }>;
  rows: Array<{ shift: number; at: string; lagna: Spot; vargas: Record<string, number>; kunda: boolean; dashas: Graha[][] }>;
  kunda: Spot & { agrees: boolean; birth_star: number; near: Array<{ from: number; to: number }> };
}
export interface SudarshanaData { lagna: number; signs: Record<Graha, number>; months: string[] }
export type Cell = [number, number];
export interface SbcGraha extends Spot { retrograde: boolean; star: number; cell: Cell; lines: Record<"across" | "ahead" | "behind", Cell[]>; strikes: Array<"across" | "ahead" | "behind">; latta: number | null; aspects: number[] }
export interface SbcData {
  at: string; grid: string[][]; stars: string[]; natal: Record<Graha, number>; planets: Record<Graha, SbcGraha>;
  birth: { cells: Record<"star" | "sign" | "tithi" | "weekday", Cell>; star: number; tithi: number; weekday: number; moon: Spot };
  fort: { lord: Graha; guard: Graha; planets: Record<Graha, FortPlace> };
}
export type FortRing = "bahya" | "prakara" | "durgantara" | "stambha";
/** Where a graha stands in the fort: `n` stars after the birth star, going in, coming out, or on the pillar. */
export interface FortPlace { n: number; ring: FortRing; way: "in" | "out" | null }

/* ── the moving sky ── */
/** One time a graha comes to what is looked for: `until` for a stay, null for one exact moment. */
export interface SkyPart { at: string; until: string | null; direct: boolean; point: Spot; from_lagna: number; from_moon: number; age: number | null; dasha: Graha[] }
export interface SkyFindData { visits: SkyPart[][]; now: Spot & { retrograde: boolean; from_lagna: number; from_moon: number }; target: Spot | null }
export type SkyKind = "sign" | "star" | "pada" | "retro" | "direct" | "sets" | "rises" | "meet" | "new_moon" | "full_moon" | "birth" | "eclipse";
export interface SkyEvent {
  at: string; kind: SkyKind; planet: Graha; sign_index: number; from_lagna: number; from_moon: number; point: Spot | null;
  direct?: boolean; star?: number; pada?: number; new_star?: boolean; other?: Graha | "Lagna"; war?: boolean; good?: boolean; type?: EclipseType; visible?: boolean;
}
export type Mood = "good" | "mid" | "bad";
export interface SkyDay { date: string; weekday: number; sunrise: string; tithi: number; moon: Spot; from_moon: number; chandra: Mood; tara: string }
export interface SkyMonthData { month: string; moon_sign: number; lagna_sign: number; events: SkyEvent[]; days: SkyDay[] }
export type EclipseType = "total" | "annular" | "hybrid" | "partial" | "penumbral";
export interface EclipseRow {
  of: "Sun" | "Moon"; type: EclipseType; at: string; tz: number; magnitude: number; point: Spot; from_lagna: number; from_moon: number; result: Mood; /** for each birth sign */ results: Mood[];
  age: number | null; dasha: Graha[]; near: Array<{ on: Graha | "Lagna"; house: number; orb: number }>; visible: boolean;
  seen: { from: string; to: string; best: string; magnitude: number; covered: number; rising: boolean; setting: boolean } | null; sutak: { from: string; for_weak: string; to: string } | null;
  contacts?: Partial<Record<"shade_in" | "shade_out" | "first" | "last" | "inner_first" | "inner_last", string>>; chart: { lagna: number; signs: Record<Graha, number> };
}
export interface EclipseData { year: number; years: number; moon_sign: number; eclipses: EclipseRow[] }
export interface PraveshData {
  year: number; age: number; at: string; tz: number; lagna: Spot; planets: Record<Graha, Spot & { retrograde: boolean; house: number }>; natal_lagna: number; natal: Record<Graha, number>;
  tithi: number; masa_amanta: number; adhika: boolean; lords: { day: Graha; hora: Graha } | null; /** by the other way of counting, when that is another day */ other_way: string | null;
}
/** One chart a country is read from: a year, a month, a Moon, a slow graha's step. */
export interface MediniMoment {
  kind: "lunar_year" | "solar_year" | "ardra" | "sankranti" | "new" | "full" | "ingress" | "station" | "meeting"; at: string; /** until when it is read; null when that lies beyond 2399 */ until: string | null; by: "sun" | "moon"; lagna: number;
  sign_index?: number; month?: number; adhika?: boolean; eclipse?: EclipseType | null; planet?: Graha; other?: Graha; back?: boolean; retro?: boolean; facing?: boolean;
}
export type OfficerId = "king" | "minister" | "general" | "crops" | "grain" | "prices" | "clouds" | "juices" | "dry";
export interface MediniData {
  year: number; samvat: { vikram: number; shaka: number; samvatsara: number }; new_year_day: string; moments: MediniMoment[];
  /** `other`: the lord by almanacs that count the night to the other day */ officers: Array<{ id: OfficerId; lord: Graha; other: Graha | null; at: string }>;
}
export interface StarPada { star: number; pada: number }
export interface StarMatchData {
  signs: { boy: number; girl: number }; ashtakoot: MilanData["full"]["ashtakoot"]; /** the higher total, when the pada alone leaves the vashya open */ up_to: number | null;
  rajju: { boy: number; girl: number; dosha: boolean }; vedha: boolean; with_all: Record<"boy" | "girl", Array<{ total: number; nadi: boolean; bhakoot: boolean }>>;
}
export interface StarDayData { parts: Array<StarPada & { sign_index: number; from: string; until: string }> }

/** The time was read off the place's own sun clock (local mean time), not off a zone's: longitude / 15 hours. */
export const lmtOf = (lon: number) => +(lon / 15).toFixed(6);
export const isLmt = (c: Client) => !c.timezone && Math.abs(c.tz - c.lon / 15) < 0.003 && (c.tz * 4) % 1 !== 0;
export const birthOf = (c: Client) => ({ dob: c.dob, tob: c.tob, lat: c.lat, lon: c.lon, tz: c.tz });
/** The nine sub-periods of a period: an antardasha list comes with the chart, deeper ones are asked for once. */
export function subPeriods(p: Period, tz: number): Promise<Period[]> {
  if (p.antardashas) return Promise.resolve(p.antardashas);
  return call<{ periods: Period[] }>("dasha/children", { lord: p.lord, start_time: p.start_time, end_time: p.end_time, years: p.years, tz }).then((d) => d.periods);
}

/* ── dates ── */
const MONTHS_HI = ["जन", "फ़र", "मार्च", "अप्रैल", "मई", "जून", "जुल", "अग", "सित", "अक्टू", "नव", "दिस"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso: string, hi: boolean): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} ${(hi ? MONTHS_HI : MONTHS_EN)[m - 1]} ${y}`;
}
/** "2026-12-25T14:05": now, or the moment `ms`, on the clock at UTC offset `tz`. */
export const nowAt = (tz: number, ms = Date.now()) => new Date(ms + tz * 3600_000).toISOString().slice(0, 16);
export const running = (list: Array<{ start_time: string; end_time: string }>, at: string) => list.findIndex((p) => p.start_time <= at && at < p.end_time);
export const fmtTime = (iso: string, hi: boolean) => `${fmtDate(iso, hi)}, ${iso.slice(11, 16)}`;
/** "2027-06" as "जून 2027". */
export const fmtMonth = (iso: string, hi: boolean) => `${(hi ? MONTHS_HI : MONTHS_EN)[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;
/** The astrologer's own clock (transits are read on it, whatever the birth place was). */
export const HERE_TZ = () => -new Date().getTimezoneOffset() / 60;
/** Longitude inside its sign as 12°34′. */
export const degMin = (lon: number) => { const m = Math.floor((((lon % 30) + 30) % 30) * 60 + 1e-6); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}′`; };
export const mod12 = (n: number) => ((n % 12) + 12) % 12;

/* ── words shared by several tools ── */
export const RELATION: Record<Relation, Two> = {
  own: { hi: "स्वराशि", en: "Own" }, great_friend: { hi: "अधिमित्र", en: "Great friend" }, friend: { hi: "मित्र", en: "Friend" },
  neutral: { hi: "सम", en: "Neutral" }, enemy: { hi: "शत्रु", en: "Enemy" }, great_enemy: { hi: "अधिशत्रु", en: "Great enemy" },
};
export const AVASTHA: Record<string, Two> = {
  bala: { hi: "बाल", en: "Infant" }, kumara: { hi: "कुमार", en: "Youth" }, yuva: { hi: "युवा", en: "Adult" }, vriddha: { hi: "वृद्ध", en: "Old" }, mrita: { hi: "मृत", en: "Dead" },
  jagrat: { hi: "जाग्रत", en: "Awake" }, swapna: { hi: "स्वप्न", en: "Dreaming" }, sushupti: { hi: "सुषुप्ति", en: "Asleep" },
  deepta: { hi: "दीप्त", en: "Bright" }, swastha: { hi: "स्वस्थ", en: "At ease" }, mudita: { hi: "मुदित", en: "Glad" }, shanta: { hi: "शांत", en: "Calm" }, deena: { hi: "दीन", en: "Low" }, duhkhita: { hi: "दुखित", en: "Unhappy" },
  shayana: { hi: "शयन", en: "Lying down" }, upaveshana: { hi: "उपवेशन", en: "Sitting" }, netrapani: { hi: "नेत्रपाणि", en: "Hand on eyes" }, prakashana: { hi: "प्रकाशन", en: "Shining" },
  gamana: { hi: "गमन", en: "Going" }, agamana: { hi: "आगमन", en: "Coming" }, sabha: { hi: "सभा", en: "In assembly" }, agama: { hi: "आगम", en: "Acquiring" },
  bhojana: { hi: "भोजन", en: "Eating" }, nrityalipsa: { hi: "नृत्यलिप्सा", en: "Eager to dance" }, kautuka: { hi: "कौतुक", en: "Curious" }, nidra: { hi: "निद्रा", en: "Sleeping" },
};
export const TARA_WORD: Record<string, Two & { good: boolean | null }> = {
  janma: { hi: "जन्म", en: "Janma", good: null }, sampat: { hi: "संपत", en: "Sampat", good: true }, vipat: { hi: "विपत", en: "Vipat", good: false },
  kshema: { hi: "क्षेम", en: "Kshema", good: true }, pratyak: { hi: "प्रत्यक", en: "Pratyak", good: false }, sadhana: { hi: "साधक", en: "Sadhaka", good: true },
  naidhana: { hi: "वध", en: "Naidhana", good: false }, mitra: { hi: "मित्र", en: "Mitra", good: true }, parama_mitra: { hi: "अतिमित्र", en: "Ati-mitra", good: true },
};
export const MURTI_WORD: Record<string, Two> = { gold: { hi: "स्वर्ण", en: "Gold" }, silver: { hi: "रजत", en: "Silver" }, copper: { hi: "ताम्र", en: "Copper" }, iron: { hi: "लौह", en: "Iron" } };
