/** The 22 main tarot cards as the API knows them: names, first meanings, and the answer /v1/tarot/yes-no gives when the card comes
 *  upright (a reversed card is always "no" there). Written out here so the tarot pages can show them without a call. */
export type TarotAnswer = "yes" | "no" | "maybe";

export const TAROT_MAJORS: { id: number; en: string; hi: string; answer: TarotAnswer; wordsHi: string; wordsEn: string }[] = [
  { id: 0, en: "The Fool", hi: "मूर्ख", answer: "maybe", wordsHi: "शुरुआत, निर्दोषता, सहजता", wordsEn: "beginnings, innocence, spontaneity" },
  { id: 1, en: "The Magician", hi: "जादूगर", answer: "yes", wordsHi: "इच्छाशक्ति, कौशल, संकल्प-सिद्धि", wordsEn: "willpower, skill, manifestation" },
  { id: 2, en: "The High Priestess", hi: "महायाजिका", answer: "no", wordsHi: "अंतर्ज्ञान, पवित्र ज्ञान, दिव्य स्त्री-शक्ति", wordsEn: "intuition, sacred knowledge, divine feminine" },
  { id: 3, en: "The Empress", hi: "महारानी", answer: "yes", wordsHi: "स्त्रीत्व, सौंदर्य, प्रकृति", wordsEn: "femininity, beauty, nature" },
  { id: 4, en: "The Emperor", hi: "सम्राट", answer: "maybe", wordsHi: "अधिकार, संरचना, नियंत्रण", wordsEn: "authority, structure, control" },
  { id: 5, en: "The Hierophant", hi: "धर्मगुरु", answer: "no", wordsHi: "आध्यात्मिक ज्ञान, परंपरा, नियम-पालन", wordsEn: "spiritual wisdom, tradition, conformity" },
  { id: 6, en: "The Lovers", hi: "प्रेमी", answer: "yes", wordsHi: "प्रेम, सामंजस्य, रिश्ते", wordsEn: "love, harmony, relationships" },
  { id: 7, en: "The Chariot", hi: "रथ", answer: "yes", wordsHi: "नियंत्रण, इच्छाशक्ति, विजय", wordsEn: "control, willpower, victory" },
  { id: 8, en: "Strength", hi: "शक्ति", answer: "yes", wordsHi: "शक्ति, साहस, धैर्य", wordsEn: "strength, courage, patience" },
  { id: 9, en: "The Hermit", hi: "एकांतवासी", answer: "maybe", wordsHi: "आत्म-मंथन, आत्म-चिंतन, मार्गदर्शन", wordsEn: "soul searching, introspection, guidance" },
  { id: 10, en: "Wheel of Fortune", hi: "भाग्यचक्र", answer: "yes", wordsHi: "सौभाग्य, कर्मफल, जीवन-चक्र", wordsEn: "good luck, karma, life cycles" },
  { id: 11, en: "Justice", hi: "न्याय", answer: "yes", wordsHi: "न्याय, निष्पक्षता, सत्य", wordsEn: "justice, fairness, truth" },
  { id: 12, en: "The Hanged Man", hi: "उल्टा लटका हुआ", answer: "no", wordsHi: "समर्पण, नया दृष्टिकोण, आत्मज्ञान", wordsEn: "surrender, new perspective, enlightenment" },
  { id: 13, en: "Death", hi: "मृत्यु", answer: "no", wordsHi: "अंत, परिवर्तन, रूपांतरण", wordsEn: "endings, change, transformation" },
  { id: 14, en: "Temperance", hi: "संयम", answer: "maybe", wordsHi: "संतुलन, संयम, धैर्य", wordsEn: "balance, moderation, patience" },
  { id: 15, en: "The Devil", hi: "शैतान", answer: "no", wordsHi: "भीतर की छाया, मोह, लत", wordsEn: "shadow self, attachment, addiction" },
  { id: 16, en: "The Tower", hi: "मीनार", answer: "no", wordsHi: "अचानक बदलाव, उथल-पुथल, अराजकता", wordsEn: "sudden change, upheaval, chaos" },
  { id: 17, en: "The Star", hi: "तारा", answer: "yes", wordsHi: "आशा, विश्वास, नई स्फूर्ति", wordsEn: "hope, faith, rejuvenation" },
  { id: 18, en: "The Moon", hi: "चंद्रमा", answer: "maybe", wordsHi: "भ्रम, भय, अवचेतन मन", wordsEn: "illusion, fear, subconscious" },
  { id: 19, en: "The Sun", hi: "सूर्य", answer: "yes", wordsHi: "सकारात्मकता, मौज-मस्ती, गर्मजोशी", wordsEn: "positivity, fun, warmth" },
  { id: 20, en: "Judgement", hi: "निर्णय", answer: "maybe", wordsHi: "निर्णय, नया जन्म, अंतरात्मा की पुकार", wordsEn: "judgment, rebirth, inner calling" },
  { id: 21, en: "The World", hi: "संसार", answer: "yes", wordsHi: "समापन, एकीकरण, उपलब्धि", wordsEn: "completion, integration, accomplishment" },
];
