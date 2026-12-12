import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Astrologer Shivanii handles your data: birth details used for your reading and, for the free tools, kept 90 days to improve them; page visits counted without cookies or IP addresses; never sold or shared. Payments go through a secure payment gateway.",
};

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "760px" }}>
        <h1 style={{ marginBottom: "2rem" }}>Privacy Policy</h1>
        <div style={{ color: "var(--ink-light)", lineHeight: 1.8, fontSize: "0.95rem" }}>
          <p style={{ marginBottom: "1rem" }}>
            <strong>Last updated:</strong> December 2026
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Data we collect</h2>
          <p style={{ marginBottom: "1rem" }}>
            When you book a reading, we collect your name, email address, WhatsApp number, and birth details
            (date, time, and place of birth). We use this information solely to provide the astrology reading
            you requested.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>How we use your data</h2>
          <p style={{ marginBottom: "1rem" }}>
            Your birth data is used to calculate and prepare your reading, and for the free tools as described
            below. We do not sell or share your data, and we do not use it for advertising.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Free tools</h2>
          <p style={{ marginBottom: "1rem" }}>
            When you use a free tool on this site, such as kundli, matching, panchang, tarot or numerology, we save
            what you entered (for example your date, time and place of birth, or a name) together with the result we
            showed you. We use these records only to see which tools people use and to find and fix mistakes in our
            calculations. Only our team can see them. We do not sell or share them, and we do not use them for
            advertising.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>How long we keep it</h2>
          <p style={{ marginBottom: "1rem" }}>
            Free tool records are deleted automatically after 90 days. We do not save your IP address. We keep only a
            scrambled code made from it, so we can count visitors without knowing who you are.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Page visits</h2>
          <p style={{ marginBottom: "1rem" }}>
            We count how many people open each page, and which website (for example a search engine) sent them here.
            We use no cookies for this and store nothing on your device. We do not save your IP address: each visitor
            gets an anonymous code that changes every day, so we cannot follow anyone from one day to the next. These
            daily codes are deleted after 90 days; only the totals are kept. If your browser asks sites not to track
            you (Do Not Track or Global Privacy Control), nothing is counted.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Payments</h2>
          <p style={{ marginBottom: "1rem" }}>
            Payments are processed securely by a payment gateway. We do not store any card or payment information.
          </p>
          <h2 lang="hi" className="devanagari" style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>निःशुल्क टूल्स (हिंदी में)</h2>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            जब आप इस साइट का कोई निःशुल्क टूल इस्तेमाल करते हैं, जैसे कुंडली, मिलान, पंचांग, टैरो या अंक ज्योतिष, तो आपने जो
            भरा (जैसे जन्म तिथि, समय और स्थान, या कोई नाम) और आपको जो परिणाम दिखाया गया, हम उसे सहेजते हैं। इनका उपयोग केवल
            यह समझने के लिए होता है कि लोग कौन-से टूल इस्तेमाल करते हैं, और हमारी गणना में कोई गलती हो तो उसे पकड़कर ठीक करने
            के लिए। इन्हें केवल हमारी टीम देख सकती है। हम इन्हें न बेचते हैं, न किसी को देते हैं, और न ही विज्ञापन के लिए
            इस्तेमाल करते हैं।
          </p>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            निःशुल्क टूल्स के रिकॉर्ड 90 दिन बाद अपने-आप मिट जाते हैं। हम आपका IP address नहीं सहेजते। उससे बना केवल एक बदला
            हुआ कोड रखते हैं, ताकि बिना आपको पहचाने यह गिन सकें कि कितने लोग आए।
          </p>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            हम यह भी गिनते हैं कि कौन-सा पेज कितने लोगों ने खोला और वे किस वेबसाइट (जैसे किसी सर्च इंजन) से यहाँ आए। इसके लिए
            कोई cookie इस्तेमाल नहीं होती और आपके डिवाइस पर कुछ नहीं रखा जाता। हम आपका IP address नहीं सहेजते: हर आने वाले को
            एक बेनाम कोड मिलता है जो रोज़ बदल जाता है, इसलिए किसी को एक दिन से दूसरे दिन तक पहचाना नहीं जा सकता। ये रोज़ के कोड
            90 दिन बाद मिट जाते हैं, केवल कुल गिनती रहती है। अगर आपका ब्राउज़र साइटों से ट्रैक न करने को कहता है (Do Not Track
            या Global Privacy Control), तो कुछ नहीं गिना जाता।
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Contact</h2>
          <p>
            For privacy-related questions, email us or reach us on WhatsApp (see the Contact page).
          </p>
        </div>
      </div>
    </section>
  );
}
