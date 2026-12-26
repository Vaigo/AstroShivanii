/** Words of the almanac, the yogas' strength and the other dashas, by the number the server sends. */
import { KARANA_HI, YOGA_HI, type Graha, type Two } from "./data";

const two = (hi: string, en: string): Two[] => { const e = en.split(" "); return hi.split(" ").map((h, i) => ({ hi: h.replace(/_/g, " "), en: e[i].replace(/_/g, " ") })); };

export const NAKSHATRA = two("अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वा_फाल्गुनी उत्तरा_फाल्गुनी हस्त चित्रा स्वाति विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढ़ा उत्तराषाढ़ा श्रवण धनिष्ठा शतभिषा पूर्वा_भाद्रपद उत्तरा_भाद्रपद रेवती",
  "Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva_Phalguni Uttara_Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purva_Ashadha Uttara_Ashadha Shravana Dhanishta Shatabhisha Purva_Bhadrapada Uttara_Bhadrapada Revati");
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
export const DASHAS: Array<{ id: string; group: 0 | 1 | 2; hi: string; en: string; forHi: string; forEn: string }> = [
  { id: "yogini", group: 0, hi: "योगिनी", en: "Yogini", forHi: "हर कुंडली के लिए। आठ योगिनियों का 36 साल का चक्र, पास की घटनाओं का समय जल्दी दिखाता है।", forEn: "For every chart. Eight yoginis in a cycle of 36 years; quick to show near events." },
  { id: "ashtottari", group: 0, hi: "अष्टोत्तरी", en: "Ashtottari", forHi: "108 साल। शास्त्र की शर्त: राहु लग्नेश से केंद्र या त्रिकोण में हो और लग्न में न हो।", forEn: "108 years. The text's condition: Rahu in a kendra or trikona from the lagna lord, and not in the lagna." },
  { id: "kalachakra", group: 1, hi: "कालचक्र", en: "Kalachakra", forHi: "चंद्र के नक्षत्र चरण से राशियों की दशा। देह राशि शरीर की और जीव राशि प्राण की मानी जाती है।", forEn: "Signs in turn, from the pada of the Moon. The Deha sign stands for the body, the Jiva sign for the life." },
  { id: "narayana", group: 1, hi: "नारायण", en: "Narayana", forHi: "लग्न और सप्तम में जो बली हो, वहाँ से चलती है। दशा राशि जिस भाव में हो, उस भाव की बातें उस समय आगे आती हैं।", forEn: "Runs from the stronger of the lagna and the 7th. The house of the dasha sign tells what comes forward in that time." },
  { id: "sudasa", group: 1, hi: "सुदशा", en: "Sudasa", forHi: "श्री लग्न से चलती है। धन और समृद्धि के समय के लिए देखी जाती है।", forEn: "Runs from Shri Lagna. Read for the times of money and prosperity." },
  { id: "shodashottari", group: 2, hi: "षोडशोत्तरी", en: "Shodashottari", forHi: "116 साल। शर्त: कृष्ण पक्ष में चंद्र की होरा का लग्न, या शुक्ल पक्ष में सूर्य की होरा का।", forEn: "116 years. Condition: lagna in the Moon's hora in Krishna paksha, or in the Sun's hora in Shukla paksha." },
  { id: "dwadashottari", group: 2, hi: "द्वादशोत्तरी", en: "Dwadashottari", forHi: "112 साल। शर्त: लग्न शुक्र के नवांश में।", forEn: "112 years. Condition: the lagna in a navamsha of Venus." },
  { id: "panchottari", group: 2, hi: "पंचोत्तरी", en: "Panchottari", forHi: "105 साल। शर्त: कर्क लग्न, और लग्न कर्क के ही द्वादशांश में।", forEn: "105 years. Condition: Cancer lagna, also in the dwadashamsha of Cancer." },
  { id: "shatabdika", group: 2, hi: "शताब्दिका", en: "Shatabdika", forHi: "100 साल। शर्त: लग्न वर्गोत्तम।", forEn: "100 years. Condition: a vargottama lagna." },
  { id: "chaturashiti", group: 2, hi: "चतुरशीति-समा", en: "Chaturashiti-sama", forHi: "84 साल। शर्त: दशमेश दशम में।", forEn: "84 years. Condition: the 10th lord in the 10th." },
  { id: "dwisaptati", group: 2, hi: "द्विसप्तति-समा", en: "Dwisaptati-sama", forHi: "72 साल। शर्त: लग्नेश सप्तम में या सप्तमेश लग्न में।", forEn: "72 years. Condition: the lagna lord in the 7th, or the 7th lord in the lagna." },
  { id: "shashtihayani", group: 2, hi: "षष्टिहायनी", en: "Shashtihayani", forHi: "60 साल। शर्त: सूर्य लग्न में।", forEn: "60 years. Condition: the Sun in the lagna." },
  { id: "shattrimsha", group: 2, hi: "षट्त्रिंशत्-समा", en: "Shattrimsha-sama", forHi: "36 साल। शर्त: दिन का जन्म और सूर्य की होरा का लग्न, या रात का जन्म और चंद्र की होरा का।", forEn: "36 years. Condition: a day birth with the lagna in the Sun's hora, or a night birth in the Moon's hora." },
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
