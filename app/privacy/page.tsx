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
            When you book a reading, we collect your name, WhatsApp number, birth details (date, time, and place of
            birth), what you ask or write to us, and your email address where you give it. We use this information solely to provide the astrology reading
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
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Astrologer&apos;s desk</h2>
          <p style={{ marginBottom: "1rem" }}>
            If you are an astrologer and use the desk with your account, we store the clients you save: their name, their
            date, time and place of birth, the life events you write down for them, the day you want to speak to them again and about what, and your notes and advice. We also store the
            name and contact line you print on your reports, the words you put across the pages in place of our mark, and the calculation settings you choose. We keep all this only so that you find it again, and use it for nothing else. No other account can
            see it, and our team looks at it only when you ask us for help. When you send a chart, a PDF or a text on WhatsApp, it goes
            from your own phone or browser to WhatsApp, not through our server. The photo or logo you add to the post of the day stays in your browser and never reaches us. Save a person&apos;s details only with their consent.
          </p>
          <p style={{ marginBottom: "1rem" }}>
            You can delete one client or all of them at any time. They are gone from your account at once, and from our backup
            copies within 90 days. We also count how many calculations an account makes each day, to keep the desk working
            for everyone, and delete these counts after 90 days. When you pay for a month, or to take our mark off your files, we keep the order: its amount and date,
            your email address and phone number, and we email you a few days before the month ends. If you turn on auto-payment, we also
            keep its number, whether it is on, and the date of the next payment; your bank, card and UPI details stay with the
            payment gateway and never reach us. To have your whole account
            deleted, write to us.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Payments</h2>
          <p style={{ marginBottom: "1rem" }}>
            Payments are processed securely by a payment gateway. Your bank, card and UPI details stay with the gateway and never
            reach us. For every payment on this site, an e-book included, we keep the order: what you bought, the amount and date,
            the payment number, and your name, phone number and email address where you gave them. We use this only to give you what you
            bought, to send your receipt, and to help you if something goes wrong.
          </p>
          <h2 lang="hi" className="devanagari" style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>फ्री टूल्स (हिंदी में)</h2>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            जब आप इस साइट का कोई फ्री टूल इस्तेमाल करते हैं, जैसे कुंडली, मिलान, पंचांग, टैरो या अंक ज्योतिष, तो आपने जो
            भरा (जैसे जन्म तिथि, समय और स्थान, या कोई नाम) और आपको जो रिज़ल्ट दिखाया गया, हम उसे सहेजते हैं। इनका इस्तेमाल सिर्फ़
            यह समझने के लिए होता है कि लोग कौन-से टूल इस्तेमाल करते हैं, और हमारे कैलकुलेशन में कोई गलती हो तो उसे पकड़कर ठीक करने
            के लिए। इन्हें सिर्फ़ हमारी टीम देख सकती है। हम इन्हें न बेचते हैं, न किसी को देते हैं, और न ही विज्ञापन के लिए
            इस्तेमाल करते हैं।
          </p>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            फ्री टूल्स के रिकॉर्ड 90 दिन बाद अपने-आप मिट जाते हैं। हम आपका IP address नहीं सहेजते। उससे बना सिर्फ़ एक बदला
            हुआ कोड रखते हैं, ताकि बिना आपको पहचाने यह गिन सकें कि कितने लोग आए।
          </p>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            हम यह भी गिनते हैं कि कौन-सा पेज कितने लोगों ने खोला और वे किस वेबसाइट (जैसे किसी सर्च इंजन) से यहाँ आए। इसके लिए
            कोई cookie इस्तेमाल नहीं होती और आपके डिवाइस पर कुछ नहीं रखा जाता। हम आपका IP address नहीं सहेजते: हर आने वाले को
            एक बेनाम कोड मिलता है जो रोज़ बदल जाता है, इसलिए किसी को एक दिन से दूसरे दिन तक पहचाना नहीं जा सकता। ये रोज़ के कोड
            90 दिन बाद मिट जाते हैं, सिर्फ़ कुल गिनती रहती है। अगर आपका ब्राउज़र साइटों से ट्रैक न करने को कहता है (Do Not Track
            या Global Privacy Control), तो कुछ नहीं गिना जाता।
          </p>
          <h2 lang="hi" className="devanagari" style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>ज्योतिष डेस्क (हिंदी में)</h2>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            अगर आप ज्योतिषी हैं और अपने अकाउंट से डेस्क इस्तेमाल करते हैं, तो आप जिन क्लाइंट को सेव करते हैं उनका नाम, जन्म तारीख़,
            समय और स्थान, उनके जीवन की जो घटनाएँ आप लिखें, उनसे फिर बात करने की तारीख़ और विषय, और आपके नोट और सलाह हम सहेजते हैं। रिपोर्ट पर छपने वाला आपका नाम और कॉन्टैक्ट, हमारे वॉटरमार्क की जगह लिखे आपके शब्द, और कैलकुलेशन की आपकी सेटिंग भी सहेजते हैं। यह सब
            सिर्फ़ इसलिए रखा जाता है कि आपको दोबारा मिल सके, किसी और काम में नहीं आता। कोई दूसरा अकाउंट इसे नहीं देख सकता, और हमारी
            टीम इसे तभी देखती है जब आप ख़ुद मदद माँगें। जब आप कोई कुंडली, PDF या मैसेज WhatsApp पर भेजते हैं, तो वह आपके अपने फ़ोन या ब्राउज़र से WhatsApp को जाता है, हमारे सर्वर से नहीं। “आज की पोस्ट” में लगाई आपकी फ़ोटो या लोगो आपके ब्राउज़र में ही रहता है, हमारे पास नहीं आता। किसी की जानकारी उनकी सहमति से ही सेव करें।
          </p>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            आप किसी एक क्लाइंट को या सभी को कभी भी हटा सकते हैं। वे आपके अकाउंट से उसी समय हट जाते हैं, और हमारी बैकअप कॉपियों से 90
            दिन के भीतर। डेस्क सबके लिए ठीक चलती रहे, इसलिए हम यह भी गिनते हैं कि एक अकाउंट से दिन में कितने कैलकुलेशन हुए; यह गिनती
            90 दिन बाद मिट जाती है। महीने का, या फ़ाइलों से हमारा वॉटरमार्क हटाने का पेमेंट करने पर हम उसका रिकॉर्ड रखते हैं: रकम, तारीख़, आपका ईमेल और फ़ोन नंबर, और महीना पूरा होने से कुछ दिन पहले ईमेल से याद दिलाते हैं। ऑटो-पेमेंट चालू करने पर हम उसका नंबर, वह चालू है या नहीं, और अगले पेमेंट की तारीख़ भी रखते हैं; आपके बैंक, कार्ड और UPI की जानकारी पेमेंट गेटवे के पास रहती है, हम तक नहीं आती। पूरा अकाउंट हटवाना हो तो हमें लिखें।
          </p>
          <h2 lang="hi" className="devanagari" style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>पेमेंट (हिंदी में)</h2>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            पेमेंट एक सुरक्षित पेमेंट गेटवे से होता है। आपके बैंक, कार्ड और UPI की जानकारी गेटवे के पास रहती है, हम तक नहीं आती। इस साइट
            के हर पेमेंट का, ई-बुक का भी, हम रिकॉर्ड रखते हैं: क्या ख़रीदा, रकम और तारीख़, पेमेंट नंबर, और आपका नाम, फ़ोन नंबर और ईमेल,
            अगर आपने दिए हों। यह सिर्फ़ इसलिए कि आपकी ख़रीदी चीज़ आपको मिले, रसीद भेजी जा सके, और कोई प्रॉब्लम हो तो हम मदद कर सकें।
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
