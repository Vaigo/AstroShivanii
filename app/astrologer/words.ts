/** Words of the almanac, the yogas' strength and the other dashas, by the number the server sends. */
import { KARANA_HI, YOGA_HI, type DeskOptions, type EclipseType, type Graha, type Mood, type Star, type Two } from "./data";

const two = (hi: string, en: string): Two[] => { const e = en.split(" "); return hi.split(" ").map((h, i) => ({ hi: h.replace(/_/g, " "), en: e[i].replace(/_/g, " ") })); };

export const NAKSHATRA = two("अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वा_फाल्गुनी उत्तरा_फाल्गुनी हस्त चित्रा स्वाति विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढ़ा उत्तराषाढ़ा श्रवण धनिष्ठा शतभिषा पूर्वा_भाद्रपद उत्तरा_भाद्रपद रेवती",
  "Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva_Phalguni Uttara_Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purva_Ashadha Uttara_Ashadha Shravana Dhanishtha Shatabhisha Purva_Bhadrapada Uttara_Bhadrapada Revati");
const TITHI15 = two("प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी", "Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi");
export const PAKSHA = (i: number): Two => (i < 15 ? { hi: "शुक्ल", en: "Shukla" } : { hi: "कृष्ण", en: "Krishna" });
export const tithi = (i: number): Two => (i === 14 ? { hi: "पूर्णिमा", en: "Purnima" } : i === 29 ? { hi: "अमावस्या", en: "Amavasya" } : TITHI15[i % 15]);
export const DAY_YOGA27: Two[] = Object.entries(YOGA_HI).map(([en, hi]) => ({ hi, en }));
const MOVING = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"], FIXED = ["Shakuni", "Chatushpada", "Naga"];
export const karana = (i: number): Two => { const en = i === 0 ? "Kimstughna" : i > 56 ? FIXED[i - 57] : MOVING[(i - 1) % 7]; return { hi: KARANA_HI[en], en }; };
export const MASA = two("चैत्र वैशाख ज्येष्ठ आषाढ़ श्रावण भाद्रपद आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन", "Chaitra Vaishakha Jyeshtha Ashadha Shravana Bhadrapada Ashwin Kartika Margashirsha Pausha Magha Phalguna");
export const VARA = two("रविवार सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार", "Sunday Monday Tuesday Wednesday Thursday Friday Saturday");
export const VARA_LORD: Graha[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
export const SAMVATSARA = two("प्रभव विभव शुक्ल प्रमोद प्रजापति अंगिरा श्रीमुख भाव युवा धाता ईश्वर बहुधान्य प्रमाथी विक्रम वृष चित्रभानु सुभानु तारण पार्थिव व्यय सर्वजित सर्वधारी विरोधी विकृति खर नंदन विजय जय मन्मथ दुर्मुख हेमलंबी विलंबी विकारी शार्वरी प्लव शुभकृत शोभकृत क्रोधी विश्वावसु पराभव प्लवंग कीलक सौम्य साधारण विरोधकृत परिधावी प्रमादी आनंद राक्षस नल पिंगल कालयुक्त सिद्धार्थी रौद्र दुर्मति दुंदुभि रुधिरोद्गारी रक्ताक्षी क्रोधन क्षय",
  "Prabhava Vibhava Shukla Pramoda Prajapati Angira Shrimukha Bhava Yuva Dhata Ishvara Bahudhanya Pramathi Vikrama Vrisha Chitrabhanu Subhanu Tarana Parthiva Vyaya Sarvajit Sarvadhari Virodhi Vikriti Khara Nandana Vijaya Jaya Manmatha Durmukha Hemalambi Vilambi Vikari Sharvari Plava Shubhakrit Shobhakrit Krodhi Vishvavasu Parabhava Plavanga Kilaka Saumya Sadharana Virodhakrit Paridhavi Pramadi Ananda Rakshasa Nala Pingala Kalayukta Siddharthi Raudra Durmati Dundubhi Rudhirodgari Raktakshi Krodhana Kshaya");
export const ritu = (sun: number): Two => two("वसंत ग्रीष्म वर्षा शरद हेमंत शिशिर", "Vasanta Grishma Varsha Sharad Hemanta Shishira")[Math.floor(((sun + 1) % 12) / 2)];
export const ayana = (sun: number): Two => (sun >= 9 || sun <= 2 ? { hi: "उत्तरायण", en: "Uttarayana" } : { hi: "दक्षिणायन", en: "Dakshinayana" });
const DIR = { e: { hi: "पूर्व", en: "East" }, s: { hi: "दक्षिण", en: "South" }, w: { hi: "पश्चिम", en: "West" }, n: { hi: "उत्तर", en: "North" } };
export const dishaShool = (weekday: number): Two => [DIR.w, DIR.e, DIR.n, DIR.n, DIR.s, DIR.w, DIR.e][weekday];
export const moonLives = (sign: number): Two => [DIR.e, DIR.s, DIR.w, DIR.n][sign % 4];

type Rated = Two & { good: boolean };
export const WINDOW: Record<string, Rated> = {
  brahma: { hi: "ब्रह्म मुहूर्त", en: "Brahma muhurta", good: true }, abhijit: { hi: "अभिजित मुहूर्त", en: "Abhijit", good: true }, vijaya: { hi: "विजय मुहूर्त", en: "Vijaya", good: true },
  godhuli: { hi: "गोधूलि", en: "Godhuli", good: true }, nishita: { hi: "निशीथ काल", en: "Nishita", good: true }, amrit: { hi: "अमृत काल", en: "Amrit kaal", good: true },
  rahu: { hi: "राहु काल", en: "Rahu kaal", good: false }, gulika: { hi: "गुलिक काल", en: "Gulika kaal", good: false }, yama: { hi: "यमगंड", en: "Yamaganda", good: false },
  durmuhurta: { hi: "दुर्मुहूर्त", en: "Durmuhurta", good: false }, varjyam: { hi: "वर्ज्य", en: "Varjyam", good: false },
};
export const DAY_YOGA: Record<string, Two> = {
  sarvartha: { hi: "सर्वार्थ सिद्धि", en: "Sarvartha Siddhi" }, amrit_siddhi: { hi: "अमृत सिद्धि", en: "Amrit Siddhi" }, ravi_pushya: { hi: "रवि पुष्य", en: "Ravi Pushya" },
  guru_pushya: { hi: "गुरु पुष्य", en: "Guru Pushya" }, ravi: { hi: "रवि योग", en: "Ravi yoga" }, dwipushkar: { hi: "द्विपुष्कर", en: "Dwipushkar" }, tripushkar: { hi: "त्रिपुष्कर", en: "Tripushkar" },
};
export const MARK: Record<string, Two> = { bhadra: { hi: "भद्रा", en: "Bhadra" }, panchak: { hi: "पंचक", en: "Panchak" }, ganda: { hi: "गंडमूल", en: "Ganda moola" } };
export const CHO: Record<string, Rated> = {
  Udveg: { hi: "उद्वेग", en: "Udveg", good: false }, Char: { hi: "चर", en: "Char", good: true }, Labh: { hi: "लाभ", en: "Labh", good: true }, Amrit: { hi: "अमृत", en: "Amrit", good: true },
  Kaal: { hi: "काल", en: "Kaal", good: false }, Shubh: { hi: "शुभ", en: "Shubh", good: true }, Rog: { hi: "रोग", en: "Rog", good: false },
};
/** The parts of the Gowri panchang of the south. */
export const GOWRI: Record<string, Two> = {
  uthi: { hi: "उथि", en: "Uthi" }, amirdha: { hi: "अमृत", en: "Amirdha" }, rogam: { hi: "रोग", en: "Rogam" }, laabam: { hi: "लाभ", en: "Laabam" },
  dhanam: { hi: "धन", en: "Dhanam" }, sugam: { hi: "सुख", en: "Sugam" }, soram: { hi: "सोरम (चोर)", en: "Soram" }, visham: { hi: "विष", en: "Visham" },
};
export const MUHURTA_HI = "रुद्र अहि मित्र पितृ वसु वाराह विश्वेदेवा विधि सतमुखी पुरुहूत वाहिनी नक्तनकरा वरुण अर्यमा भग गिरीश अजपाद अहिर्बुध्न्य पुष्य अश्विनी यम अग्नि विधातृ कंड अदिति जीव/अमृत विष्णु द्युमद्गद्युति ब्रह्म समुद्रम".split(" ");

/* ── how a graha stands, for the yogas ── */
export const WHY: Record<string, Two & { good: boolean }> = {
  exalted: { hi: "उच्च", en: "exalted", good: true }, moolatrikona: { hi: "मूलत्रिकोण", en: "moolatrikona", good: true }, own: { hi: "स्वराशि", en: "own sign", good: true }, debilitated: { hi: "नीच", en: "debilitated", good: false },
  combust: { hi: "अस्त", en: "combust", good: false }, good_house: { hi: "केंद्र या त्रिकोण में", en: "in a kendra or trikona", good: true }, hard_house: { hi: "त्रिक भाव में", en: "in the 6th, 8th or 12th", good: false },
  bala: { hi: "षड्बल पूरा", en: "full Shadbala", good: true }, low_bala: { hi: "षड्बल कम", en: "low Shadbala", good: false },
};

/* ── the other dashas ── */
export const YOGINI: Partial<Record<Graha, Two & { good: boolean }>> = {
  Moon: { hi: "मंगला", en: "Mangala", good: true }, Sun: { hi: "पिंगला", en: "Pingala", good: false }, Jupiter: { hi: "धान्या", en: "Dhanya", good: true }, Mars: { hi: "भ्रामरी", en: "Bhramari", good: false },
  Mercury: { hi: "भद्रिका", en: "Bhadrika", good: true }, Saturn: { hi: "उल्का", en: "Ulka", good: false }, Venus: { hi: "सिद्धा", en: "Siddha", good: true }, Rahu: { hi: "संकटा", en: "Sankata", good: false },
};
export const DASHAS: Array<{ id: string; group: 0 | 1 | 2 | 3 | 4; hi: string; en: string; forHi: string; forEn: string }> = [
  { id: "yogini", group: 0, hi: "योगिनी", en: "Yogini", forHi: "हर कुंडली के लिए। आठ योगिनियों का 36 साल का चक्र, पास की घटनाओं का समय जल्दी दिखाता है।", forEn: "For every chart. Eight yoginis in a cycle of 36 years; quick to show near events." },
  { id: "ashtottari", group: 0, hi: "अष्टोत्तरी", en: "Ashtottari", forHi: "108 साल। शास्त्र की शर्त: राहु लग्नेश से केंद्र या त्रिकोण में हो और लग्न में न हो।", forEn: "108 years. The text's condition: Rahu in a kendra or trikona from the lagna lord, and not in the lagna." },
  { id: "kalachakra", group: 1, hi: "कालचक्र", en: "Kalachakra", forHi: "चंद्र के नक्षत्र चरण से राशियों की दशा। देह राशि शरीर की और जीव राशि प्राण की मानी जाती है।", forEn: "Signs in turn, from the pada of the Moon. The Deha sign stands for the body, the Jiva sign for the life." },
  { id: "narayana", group: 1, hi: "नारायण", en: "Narayana", forHi: "लग्न और सप्तम में जो बली हो, वहाँ से चलती है। दशा राशि जिस भाव में हो, उस भाव की बातें उस समय आगे आती हैं।", forEn: "Runs from the stronger of the lagna and the 7th. The house of the dasha sign tells what comes forward in that time." },
  { id: "sudasa", group: 1, hi: "सुदशा", en: "Sudasa", forHi: "श्री लग्न से चलती है। धन और समृद्धि के समय के लिए देखी जाती है।", forEn: "Runs from Shri Lagna. Read for the times of money and prosperity." },
  { id: "drig", group: 1, hi: "दृग", en: "Drig", forHi: "नौवें, दसवें और ग्यारहवें भाव से, हर बार पहले वह राशि और फिर जिन राशियों को वह देखती है। धर्म, साधना और गुरु की बात के लिए देखी जाती है।", forEn: "From the 9th, 10th and 11th houses: each sign, then the signs it looks at. Read for dharma, spiritual practice and teachers." },
  { id: "lagnamshaka", group: 1, hi: "लग्नांशक", en: "Lagnamshaka", forHi: "लग्न का नवांश जिस राशि में हो, वहाँ से नारायण के क्रम से चलती है। व्यक्ति के अपने जीवन की दिशा के लिए।", forEn: "Begins from the navamsha sign of the lagna and follows Narayana's order. Read for the course of the person's own life." },
  { id: "padanathamsha", group: 1, hi: "पदनाथांश", en: "Padanathamsha", forHi: "आरूढ़ लग्न के स्वामी का नवांश जिस राशि में हो, वहाँ से, नवांश कुंडली के भीतर चलती है। मान, पद और लोगों में छवि के लिए।", forEn: "Begins from the navamsha sign of the lord of the arudha lagna and runs inside the navamsha. Read for standing, position and image." },
  { id: "kendradi", group: 1, hi: "लग्न केंद्रादि", en: "Lagna Kendradi", forHi: "लग्न और सप्तम में जो बली हो, वहाँ से: पहले चारों केंद्र, फिर उनके बाद के भाव, फिर बाक़ी चार।", forEn: "From the stronger of the lagna and the 7th: first its four kendras, then the houses after them, then the last four." },
  { id: "mandooka_rao", group: 1, hi: "मंडूक (के. एन. राव)", en: "Mandooka (K.N. Rao)", forHi: "मेंढक की तरह छलाँग लगाकर एक केंद्र से दूसरे केंद्र पर जाती है। शर्त: केंद्रों में चार या उससे ज़्यादा ग्रह। पद, विवाह और बड़े मोड़ के लिए देखी जाती है।", forEn: "Leaps like a frog from kendra to kendra. Condition: four grahas or more in the kendras. Read for career, marriage and the large turns of life." },
  { id: "moola", group: 3, hi: "मूल", en: "Moola", forHi: "लग्न, सूर्य और चंद्र में जो सबसे बली हो, उसके केंद्र के ग्रह पहले चलते हैं। पिछले कर्म की जड़ दिखाने वाली दशा मानी जाती है।", forEn: "The grahas in the kendras from the strongest of the lagna, the Sun and the Moon run first. It is taken to show the root in past karma." },
  { id: "shodashottari", group: 2, hi: "षोडशोत्तरी", en: "Shodashottari", forHi: "116 साल। शर्त: कृष्ण पक्ष में चंद्र की होरा का लग्न, या शुक्ल पक्ष में सूर्य की होरा का।", forEn: "116 years. Condition: lagna in the Moon's hora in Krishna paksha, or in the Sun's hora in Shukla paksha." },
  { id: "dwadashottari", group: 2, hi: "द्वादशोत्तरी", en: "Dwadashottari", forHi: "112 साल। शर्त: लग्न शुक्र के नवांश में।", forEn: "112 years. Condition: the lagna in a navamsha of Venus." },
  { id: "panchottari", group: 2, hi: "पंचोत्तरी", en: "Panchottari", forHi: "105 साल। शर्त: कर्क लग्न, और लग्न कर्क के ही द्वादशांश में।", forEn: "105 years. Condition: Cancer lagna, also in the dwadashamsha of Cancer." },
  { id: "shatabdika", group: 2, hi: "शताब्दिका", en: "Shatabdika", forHi: "100 साल। शर्त: लग्न वर्गोत्तम।", forEn: "100 years. Condition: a vargottama lagna." },
  { id: "chaturashiti", group: 2, hi: "चतुरशीति-समा", en: "Chaturashiti-sama", forHi: "84 साल। शर्त: दशमेश दशम में।", forEn: "84 years. Condition: the 10th lord in the 10th." },
  { id: "dwisaptati", group: 2, hi: "द्विसप्तति-समा", en: "Dwisaptati-sama", forHi: "72 साल। शर्त: लग्नेश सप्तम में या सप्तमेश लग्न में।", forEn: "72 years. Condition: the lagna lord in the 7th, or the 7th lord in the lagna." },
  { id: "shashtihayani", group: 2, hi: "षष्टिहायनी", en: "Shashtihayani", forHi: "60 साल। शर्त: सूर्य लग्न में।", forEn: "60 years. Condition: the Sun in the lagna." },
  { id: "shattrimsha", group: 2, hi: "षट्त्रिंशत्-समा", en: "Shattrimsha-sama", forHi: "36 साल। शर्त: दिन का जन्म और सूर्य की होरा का लग्न, या रात का जन्म और चंद्र की होरा का।", forEn: "36 years. Condition: a day birth with the lagna in the Sun's hora, or a night birth in the Moon's hora." },
  { id: "shoola", group: 4, hi: "शूल", en: "Shoola", forHi: "लग्न और सप्तम में जो बली हो, वहाँ से। हर राशि 9 साल। अपने शरीर के कष्ट और सँभलकर चलने के समय के लिए सबसे पहले यही देखी जाती है।", forEn: "From the stronger of the lagna and the 7th, nine years to each sign. The first one to look at for strain on one's own body and for times that ask for care." },
  { id: "niryana", group: 4, hi: "निर्याण शूल", en: "Niryana Shoola", forHi: "दूसरे और आठवें भाव में जो बली हो, वहाँ से। चर राशि 7, स्थिर 8 और द्विस्वभाव 9 साल। शूल दशा जो कहे, उसे इससे मिलाकर देखते हैं।", forEn: "From the stronger of the 2nd and the 8th house: 7 years to a movable sign, 8 to a fixed one, 9 to a dual one. What Shoola says is checked against it." },
  { id: "sthira", group: 4, hi: "स्थिर", en: "Sthira", forHi: "ब्रह्मा ग्रह जिस राशि में बैठा हो, वहाँ से। चर राशि 7, स्थिर 8 और द्विस्वभाव 9 साल।", forEn: "From the sign where the graha called Brahma stands: 7 years to a movable sign, 8 to a fixed one, 9 to a dual one." },
  { id: "brahma", group: 4, hi: "ब्रह्मा", en: "Brahma", forHi: "यह भी ब्रह्मा ग्रह की राशि से चलती है, सम राशि हो तो उसकी सातवीं से। हर राशि के साल उसके छठे भाव के स्वामी तक गिने जाते हैं।", forEn: "Also from the sign of Brahma, or from its 7th when that sign is even. The years of a sign are counted to the lord of its 6th." },
  { id: "navamsha", group: 4, hi: "नवांश", en: "Navamsha", forHi: "लग्न और सप्तम में जो बली हो, वहाँ से, और सम राशि हो तो उसके सामने वाली राशि से। हर राशि 9 साल।", forEn: "From the stronger of the lagna and the 7th, or from the sign facing it when it is even. Nine years to each sign." },
  { id: "varnada", group: 4, hi: "वर्णद", en: "Varnada", forHi: "लग्न और होरा लग्न में जो बली हो, वहाँ से। हर राशि के साल वर्णद लग्न से उसकी दूरी के बराबर होते हैं।", forEn: "From the stronger of the lagna and the Hora Lagna. A sign has as many years as it is signs away from the Varnada Lagna." },
  { id: "mandooka", group: 4, hi: "मंडूक (D-11)", en: "Mandooka (D-11)", forHi: "रुद्रांश (D-11) के भीतर, उसके लग्न के ग्यारहवें भाव से, एक राशि छोड़कर एक। शरीर के संघर्ष के समय के लिए।", forEn: "Inside the Rudramsha (D-11), from the 11th house of its lagna, every other sign. For the body's times of struggle." },
];

/* ── KP ── */
export const TOPIC: Record<string, Two> = {
  marriage: { hi: "विवाह", en: "Marriage" }, children: { hi: "संतान", en: "Children" }, job: { hi: "नौकरी", en: "Job" }, business: { hi: "व्यापार", en: "Business" }, money: { hi: "धन", en: "Money" },
  property: { hi: "घर, ज़मीन, वाहन", en: "Property, vehicle" }, study: { hi: "पढ़ाई", en: "Study" }, abroad: { hi: "विदेश", en: "Going abroad" }, recovery: { hi: "रोग से आराम", en: "Recovery" }, contest: { hi: "मुक़दमा, मुक़ाबला", en: "Court case, contest" },
};
export const RULER: Record<string, Two> = {
  day: { hi: "वार का स्वामी", en: "Day lord" }, lagna_sign: { hi: "लग्न का राशि स्वामी", en: "Lagna sign lord" }, lagna_star: { hi: "लग्न का नक्षत्र स्वामी", en: "Lagna star lord" }, lagna_sub: { hi: "लग्न का उप स्वामी", en: "Lagna sub lord" },
  moon_sign: { hi: "चंद्र का राशि स्वामी", en: "Moon sign lord" }, moon_star: { hi: "चंद्र का नक्षत्र स्वामी", en: "Moon star lord" }, moon_sub: { hi: "चंद्र का उप स्वामी", en: "Moon sub lord" },
};
export const LEVEL6: Two[] = [{ hi: "राशि", en: "Sign" }, { hi: "नक्षत्र", en: "Star" }, { hi: "उप", en: "Sub" }, { hi: "उप-उप", en: "Sub-sub" }, { hi: "सूक्ष्म", en: "Sookshma" }, { hi: "प्राण", en: "Prana" }, { hi: "देह", en: "Deha" }];

/* ── special degrees ── */
export const SAHAM: Record<string, Two & { why: Two }> = Object.fromEntries(([
  ["Punya", "पुण्य", "भाग्य, शुभ काम", "Fortune, merit"], ["Vidya", "विद्या", "पढ़ाई", "Learning"], ["Yasha", "यश", "नाम, प्रसिद्धि", "Name, fame"], ["Mitra", "मित्र", "दोस्त", "Friends"],
  ["Mahatmya", "माहात्म्य", "बड़प्पन, सम्मान", "Greatness, honour"], ["Aasha", "आशा", "इच्छाएँ", "Wishes"], ["Samartha", "सामर्थ्य", "क्षमता", "Ability"], ["Bhratri", "भ्रातृ", "भाई-बहन", "Siblings"],
  ["Gaurava", "गौरव", "आदर", "Respect"], ["Pitri", "पितृ", "पिता", "Father"], ["Rajya", "राज्य", "पद, अधिकार", "Position, authority"], ["Matri", "मातृ", "माता", "Mother"],
  ["Putra", "पुत्र", "संतान", "Children"], ["Jeeva", "जीव", "जीवन शक्ति", "Vitality"], ["Karma", "कर्म", "काम, करियर", "Work, career"], ["Roga", "रोग", "सेहत का ध्यान", "Care for health"],
  ["Kali", "कलि", "झगड़ा, कलह", "Quarrels"], ["Shastra", "शास्त्र", "गहरा ज्ञान", "Scholarship"], ["Bandhu", "बंधु", "रिश्तेदार", "Relatives"], ["Mrityu", "मृत्यु", "कठिन बदलाव", "Hard changes"],
  ["Paradesha", "परदेश", "विदेश, दूर की यात्रा", "Foreign lands"], ["Artha", "अर्थ", "धन", "Money"], ["Paradara", "परदारा", "रिश्तों में सावधानी", "Care in relationships"], ["Vanika", "वणिक", "व्यापार", "Trade"],
  ["Karyasiddhi", "कार्यसिद्धि", "काम पूरा होना", "Success of a task"], ["Vivaha", "विवाह", "शादी", "Marriage"], ["Santapa", "संताप", "मन का दुख", "Sorrow"], ["Shraddha", "श्रद्धा", "आस्था, लगन", "Faith"],
  ["Preeti", "प्रीति", "प्रेम, स्नेह", "Affection"], ["Jadya", "जाड्य", "सुस्ती, देरी", "Dullness, delay"], ["Vyapara", "व्यापार", "कारोबार", "Business"], ["Shatru", "शत्रु", "विरोधी", "Rivals"],
  ["Jalapatana", "जलपतन", "पानी से सावधानी", "Care near water"], ["Bandhana", "बंधन", "रुकावट, पाबंदी", "Restraint"], ["Apamrityu", "अपमृत्यु", "दुर्घटना से सावधानी", "Care against accidents"], ["Labha", "लाभ", "कमाई", "Gains"],
] as const).map(([id, hi, whyHi, whyEn]) => [id, { hi, en: id, why: { hi: whyHi, en: whyEn } }]));
export const COUNTED: Record<string, Two & { why: Two }> = {
  janma: { hi: "जन्म", en: "Janma", why: { hi: "शरीर, पूरा जीवन", en: "Body, the whole life" } }, jaati: { hi: "जाति", en: "Jaati", why: { hi: "कुल, अपने लोग", en: "Family, one's people" } },
  naidhana: { hi: "नैधन", en: "Naidhana", why: { hi: "कष्ट, रुकावट", en: "Hardship, obstacles" } }, karma: { hi: "कर्म", en: "Karma", why: { hi: "काम, पद", en: "Work, position" } },
  desha: { hi: "देश", en: "Desha", why: { hi: "रहने की जगह", en: "Place of living" } }, sanghatika: { hi: "सांघातिक", en: "Sanghatika", why: { hi: "साथी, समूह", en: "Companions, groups" } },
  samudayika: { hi: "सामुदायिक", en: "Samudayika", why: { hi: "घर-परिवार का सुख", en: "Welfare of the household" } }, adhana: { hi: "आधान", en: "Adhana", why: { hi: "परिवार, वंश", en: "Family line" } },
  vainashika: { hi: "वैनाशिक", en: "Vainashika", why: { hi: "हानि से सावधानी", en: "Care against loss" } }, manasa: { hi: "मानस", en: "Manasa", why: { hi: "मन की शांति", en: "Peace of mind" } },
  abhisheka: { hi: "अभिषेक", en: "Abhisheka", why: { hi: "पद, अधिकार", en: "Rank, authority" } },
};
/** The 28 stars: Abhijit stands between Uttara Ashadha and Shravana. */
/** The name of a point's star in the words the desk's own lists use. */
export const starName = (s: Star, hi: boolean) => (hi ? NAKSHATRA.find((n) => n.en === s.name)?.hi ?? s.name_hi : s.name);
export const STAR28: Two[] = [...NAKSHATRA.slice(0, 21), { hi: "अभिजित", en: "Abhijit" }, ...NAKSHATRA.slice(21)];
/** A star of 27 in the count of 28. */
export const to28 = (n: number) => (n > 20 ? n + 1 : n);
export const SPHUTA: Record<string, Two> = {
  beeja: { hi: "बीज", en: "Beeja" }, kshetra: { hi: "क्षेत्र", en: "Kshetra" }, tithi: { hi: "तिथि", en: "Tithi" }, yoga: { hi: "योग", en: "Yoga" }, rahu_tithi: { hi: "राहु तिथि", en: "Rahu tithi" },
  tri: { hi: "त्रिस्फुट", en: "Trisphuta" }, chatu: { hi: "चतुःस्फुट", en: "Chatusphuta" }, pancha: { hi: "पंचस्फुट", en: "Panchasphuta" }, prana: { hi: "प्राण", en: "Prana" }, deha: { hi: "देह", en: "Deha" },
  mrityu: { hi: "मृत्यु", en: "Mrityu" }, sukshma_tri: { hi: "सूक्ष्म त्रिस्फुट", en: "Sukshma trisphuta" },
};

/* ── life events: what is looked at for each ── */
export const EVENT: Record<string, Two & { houses: number[]; varga: string }> = {
  marriage: { hi: "विवाह", en: "Marriage", houses: [2, 7, 11], varga: "D9" }, engagement: { hi: "सगाई", en: "Engagement", houses: [2, 7, 11], varga: "D9" }, separation: { hi: "अलगाव", en: "Separation", houses: [6, 8, 12], varga: "D9" },
  child: { hi: "संतान", en: "Child", houses: [2, 5, 11], varga: "D7" }, study: { hi: "पढ़ाई, परीक्षा", en: "Study, exam", houses: [4, 5, 9], varga: "D24" }, job: { hi: "नौकरी लगी", en: "New job", houses: [2, 6, 10, 11], varga: "D10" },
  promotion: { hi: "तरक़्क़ी", en: "Promotion", houses: [2, 10, 11], varga: "D10" }, job_loss: { hi: "नौकरी छूटी", en: "Job lost", houses: [5, 8, 12], varga: "D10" }, business: { hi: "व्यापार शुरू", en: "Business begun", houses: [7, 10, 11], varga: "D10" },
  house: { hi: "घर, ज़मीन", en: "Home, land", houses: [4, 11, 12], varga: "D4" }, vehicle: { hi: "वाहन", en: "Vehicle", houses: [4, 11], varga: "D16" }, travel: { hi: "विदेश, लंबी यात्रा", en: "Abroad, long travel", houses: [3, 9, 12], varga: "D4" },
  illness: { hi: "बीमारी", en: "Illness", houses: [6, 8, 12], varga: "D30" }, accident: { hi: "दुर्घटना, ऑपरेशन", en: "Accident, surgery", houses: [6, 8, 12], varga: "D30" }, father: { hi: "पिता की घटना", en: "About the father", houses: [9, 10], varga: "D12" },
  mother: { hi: "माता की घटना", en: "About the mother", houses: [4, 9], varga: "D12" }, sibling: { hi: "भाई-बहन की घटना", en: "About a sibling", houses: [3, 11], varga: "D3" }, money_gain: { hi: "धन लाभ", en: "Money gained", houses: [2, 9, 11], varga: "D2" },
  money_loss: { hi: "धन हानि", en: "Money lost", houses: [6, 8, 12], varga: "D2" }, court: { hi: "मुक़दमा", en: "Court case", houses: [6, 7, 12], varga: "D30" }, spiritual: { hi: "दीक्षा, साधना", en: "Initiation, sadhana", houses: [5, 9, 12], varga: "D20" }, other: { hi: "कुछ और", en: "Something else", houses: [], varga: "D9" },
};

/* ── Sarvatobhadra ── */
const S28 = "अश्वि भर कृत्ति रोहि मृग आर्द्रा पुन पुष्य श्लेषा मघा पू.फा उ.फा हस्त चित्रा स्वाति विशा अनु ज्येष्ठा मूल पू.षा उ.षा अभि श्रव धनि शत पू.भा उ.भा रेव".split(" ");
const S28_EN = "Asw Bha Kri Roh Mri Ard Pun Pus Asl Mag PPh UPh Has Chi Swa Vis Anu Jye Mul PAs UAs Abh Shr Dha Sha PBh UBh Rev".split(" ");
export const STAR28_SHORT: Two[] = S28.map((hi, i) => ({ hi, en: S28_EN[i] }));
export const TITHI_GROUP: Two[] = [{ hi: "नंदा", en: "Nanda" }, { hi: "भद्रा", en: "Bhadra" }, { hi: "जया", en: "Jaya" }, { hi: "रिक्ता", en: "Rikta" }, { hi: "पूर्णा", en: "Purna" }];
/** Letters that are not on the square stand with a star instead (its number of 28), or are read as a letter that is. */
const LETTER_STAR: Record<string, number> = { घ: 5, ङ: 5, छ: 5, ष: 12, ण: 12, ठ: 12, ध: 19, फ: 19, ढ: 19, थ: 26, झ: 26, ञ: 26 };
const LETTER_AS: Record<string, string> = { ब: "व", श: "स", ऑ: "ओ", ऍ: "ए", ड़: "ड", ढ़: "ढ" };
export const NAME_LETTERS = "अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ च छ ज झ ट ठ ड ढ त थ द ध न प फ ब भ म य र ल व श ष स ह".split(" ");
/** Where a letter stands: the name of its cell on the server's grid. */
export const letterCell = (l: string) => { const x = LETTER_AS[l] ?? l; return LETTER_STAR[x] !== undefined ? `*${LETTER_STAR[x]}` : x; };
const LATIN: Array<[string, string]> = [["chh", "छ"], ["ch", "च"], ["sh", "श"], ["kh", "ख"], ["gh", "घ"], ["jh", "झ"], ["th", "थ"], ["dh", "ध"], ["ph", "फ"], ["bh", "भ"], ["aa", "आ"], ["ai", "ऐ"], ["au", "औ"], ["ee", "ई"], ["oo", "ऊ"], ["ri", "ऋ"],
  ["a", "अ"], ["b", "ब"], ["c", "क"], ["d", "द"], ["e", "ए"], ["f", "फ"], ["g", "ग"], ["h", "ह"], ["i", "इ"], ["j", "ज"], ["k", "क"], ["l", "ल"], ["m", "म"], ["n", "न"], ["o", "ओ"], ["p", "प"], ["q", "क"], ["r", "र"], ["s", "स"], ["t", "त"], ["u", "उ"], ["v", "व"], ["w", "व"], ["x", "ज"], ["y", "य"], ["z", "ज"]];
/** The first letter of a name, a guess where the name is in English letters. */
export function nameLetter(name: string): string {
  const n = name.trim().replace(/^(श्रीमती|श्री|डॉ\.?|कुमारी|पं\.?|smt\.?|shri|mrs?\.?|ms\.?|dr\.?|pt\.?)\s+/i, ""), c = n[0] ?? "";
  if (/[ऀ-ॿ]/.test(c)) { const x = LETTER_AS[c] ?? c; return NAME_LETTERS.includes(c) ? c : NAME_LETTERS.includes(x) ? x : "अ"; }
  const low = n.toLowerCase();
  return LATIN.find(([k]) => low.startsWith(k) && !(k === "ri" && !/^ri[sdt]/.test(low)))?.[1] ?? "अ";
}

/** The avakahada table: the sound a name begins with, for each of the 108 padas (the same as in lib/nakshatras.ts). */
const SOUNDS = "चू चे चो ला ली लू ले लो अ ई उ ए ओ वा वी वू वे वो का की कू घ ङ छ के को हा ही हू हे हो डा डी डू डे डो मा मी मू मे मो टा टी टू टे टो पा पी पू ष ण ठ पे पो रा री रू रे रो ता ती तू ते तो ना नी नू ने नो या यी यू ये यो भा भी भू धा फा ढा भे भो जा जी खी खू खे खो गा गी गू गे गो सा सी सू से सो दा दी दू थ झ ञ दे दो चा ची".split(" ");
export const SOUND = (star: number, pada: number, hi: boolean): string => { const s = SOUNDS[star * 4 + pada - 1]; return hi ? s : roman(s); };
const CON: Record<string, string> = { च: "Ch", ल: "L", व: "V", क: "K", घ: "Gh", ङ: "Ng", छ: "Chh", ह: "H", ड: "D", म: "M", ट: "T", प: "P", ष: "Sh", ण: "N", ठ: "Th", र: "R", त: "T", न: "N", य: "Y", भ: "Bh", ध: "Dh", फ: "Ph", ढ: "Dh", ज: "J", ख: "Kh", ग: "G", स: "S", द: "D", थ: "Th", झ: "Jh", ञ: "Ny" };
const VOW: Record<string, string> = { "\u093e": "aa", "\u0940": "ee", "\u0942": "oo", "\u0947": "e", "\u094b": "o" }, OWN: Record<string, string> = { अ: "A", ई: "Ee", उ: "U", ए: "E", ओ: "O" };
const roman = (s: string) => OWN[s] ?? CON[s[0]] + (VOW[s[1]] ?? "a");

/* ── eclipses ── */
export const ECLIPSE: Record<EclipseType, Two> = {
  total: { hi: "खग्रास (पूर्ण)", en: "total" }, annular: { hi: "कंकण (वलय)", en: "annular" }, hybrid: { hi: "कंकण और खग्रास", en: "hybrid" }, partial: { hi: "खंडग्रास (आंशिक)", en: "partial" }, penumbral: { hi: "उपच्छाया", en: "penumbral" },
};
export const eclipseName = (of: "Sun" | "Moon", type: EclipseType, hi: boolean) => (hi ? `${ECLIPSE[type].hi} ${of === "Sun" ? "सूर्य" : "चंद्र"} ग्रहण` : `${ECLIPSE[type].en[0].toUpperCase()}${ECLIPSE[type].en.slice(1)} ${of === "Sun" ? "solar" : "lunar"} eclipse`);
export const MOOD: Record<Mood, Two> = { good: { hi: "शुभ", en: "Good" }, mid: { hi: "मध्यम", en: "Middling" }, bad: { hi: "सावधानी", en: "With care" } };

/* ── settings ── */
export const AYANAMSA: Record<string, Two> = {
  lahiri: { hi: "लाहिड़ी (चित्रा पक्ष)", en: "Lahiri (Chitra paksha)" }, true_citra: { hi: "सत्य चित्रा", en: "True Chitra" }, true_pushya: { hi: "सत्य पुष्य", en: "True Pushya" },
  krishnamurti: { hi: "कृष्णमूर्ति", en: "Krishnamurti" }, raman: { hi: "रमन", en: "Raman" }, yukteshwar: { hi: "युक्तेश्वर", en: "Yukteshwar" }, suryasiddhanta: { hi: "सूर्य सिद्धांत", en: "Surya Siddhanta" },
  true_revati: { hi: "सत्य रेवती", en: "True Revati" }, fagan_bradley: { hi: "फेगन-ब्रैडली", en: "Fagan-Bradley" }, custom: { hi: "अपना मान", en: "My own value" },
};
/** The short name for the masthead and the report: "लाहिड़ी". The Surya Siddhanta's places bring their own ayanamsa. */
export const ayanamsaName = (o: DeskOptions, hi: boolean) => (AYANAMSA[o.positions === "surya" ? "suryasiddhanta" : o.ayanamsa] ?? AYANAMSA.lahiri)[hi ? "hi" : "en"].replace(/ \(.*/, "");
