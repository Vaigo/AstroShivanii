"use client";

import { useI18n } from "@/lib/i18n";
import { TAROT_MAJORS } from "@/lib/tarot-majors";

const ANSWER = { yes: { hi: "हाँ", en: "Yes" }, no: { hi: "नहीं", en: "No" }, maybe: { hi: "शायद", en: "Maybe" } };

/** The 22 main cards with their first meanings; with `answers`, also what each says to a yes or no question. */
export default function TarotCards({ answers = false }: { answers?: boolean }) {
  const isHi = useI18n().lang === "hi";
  const dev = isHi ? "devanagari" : undefined;
  return (
    <>
      <h2 className={`guide-h2${isHi ? " devanagari" : ""}`}>
        {answers
          ? isHi ? "कौन सा कार्ड हाँ कहता है, कौन सा नहीं" : "Which cards say yes and which say no"
          : isHi ? "22 बड़े टैरो कार्ड और उनके मतलब" : "The 22 major tarot cards and what they mean"}
      </h2>
      <p className={`guide-p${isHi ? " devanagari" : ""}`}>
        {answers
          ? isHi
            ? "यह इस टूल का नियम है, जब कार्ड सीधा आए। उल्टा आया कार्ड यहाँ हमेशा नहीं की तरफ़ गिना जाता है। बाकी 56 छोटे कार्डों में वैंड्स और कप्स हाँ की तरफ़ हैं, स्वॉर्ड्स और पेंटाकल्स शायद की तरफ़।"
            : "This is the rule of this tool for a card that comes upright. A reversed card always counts as a no here. Of the 56 smaller cards, Wands and Cups lean towards yes, Swords and Pentacles towards maybe."
          : isHi
            ? "रीडिंग में इनमें से कोई कार्ड आए तो बात जीवन के किसी बड़े मोड़ की मानी जाती है। बाकी 56 कार्ड रोज़ की बातों के हैं: काम, रिश्ते, सोच और पैसा।"
            : "When one of these comes up, the reading is about one of life's bigger turns. The other 56 cards speak of everyday things: work, relationships, thoughts and money."}
      </p>
      <table className="tarot-cards">
        <thead>
          <tr>
            <th className={dev}>{isHi ? "कार्ड" : "Card"}</th>
            {answers && <th className={dev}>{isHi ? "जवाब" : "Answer"}</th>}
            <th className={dev}>{isHi ? "मतलब" : "Meaning"}</th>
          </tr>
        </thead>
        <tbody>
          {TAROT_MAJORS.map((c) => (
            <tr key={c.id}>
              <th scope="row" className={dev}>{isHi ? c.hi : c.en}<small>{isHi ? c.en : c.hi}</small></th>
              {answers && <td className={dev}><strong>{isHi ? ANSWER[c.answer].hi : ANSWER[c.answer].en}</strong></td>}
              <td className={dev}>{isHi ? c.wordsHi : c.wordsEn}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
