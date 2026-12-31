import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of service for Astrologer Shivanii's readings: what you're purchasing, delivery times, refund policy, and the guidance-not-guarantee disclaimer.",
};

export default function TermsPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "760px" }}>
        <h1 style={{ marginBottom: "2rem" }}>Terms of Service</h1>
        <div style={{ color: "var(--ink-light)", lineHeight: 1.8, fontSize: "0.95rem" }}>
          <p style={{ marginBottom: "1rem" }}><strong>Last updated:</strong> December 2026</p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Nature of service</h2>
          <p style={{ marginBottom: "1rem" }}>
            Astrology readings provided by Astrologer Shivanii are for informational and guidance purposes only.
            They do not constitute medical, legal, financial, or psychological advice. Consult qualified
            professionals for decisions in these areas.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Disclaimer</h2>
          <p style={{ marginBottom: "1rem" }}>
            Astrology is a form of guidance, not a guarantee. Predictions and interpretations reflect
            astrological principles and Shivanii&apos;s personal experience and should not be treated as fact.
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Astrologer&apos;s desk</h2>
          <p style={{ marginBottom: "1rem" }}>
            The desk is paid month by month. An account&apos;s first 3 months cost ₹15 each; every later month costs ₹199. You
            can pay for one month at a time, and then nothing is charged automatically. Where the desk offers auto-payment,
            you can turn it on instead: you see the dates and amounts before you agree, and each month is then taken by
            itself until you stop it. You can stop it at any time on the desk&apos;s payment page or in your UPI app; the month
            you have paid for runs to its end. A month paid early starts when the running one ends. The desk helps with calculations: what you tell your clients is your own
            judgement and responsibility. When a month ends, your saved charts stay in your account.
          </p>
          <p style={{ marginBottom: "1rem" }}>
            The reports, chart pictures and Excel files you save carry a light AstroShivanii mark. If you want them without
            it, you can pay ₹99 once: the mark then goes off all three, and your own name, or nothing, stands in its place.
            This payment is separate from the monthly one. It belongs to the account you paid from and stays with it for as
            long as we run the desk, even if you stop paying by the month and come back later.
          </p>
          <h2 lang="hi" className="devanagari" style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>ज्योतिष डेस्क (हिंदी में)</h2>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            डेस्क का पेमेंट महीने के हिसाब से है। किसी अकाउंट के पहले 3 महीने ₹15 महीना, उसके बाद हर महीना ₹199। आप एक-एक
            महीने का पेमेंट ख़ुद कर सकते हैं, तब अपने आप कोई पैसा नहीं कटता। जहाँ डेस्क पर ऑटो-पेमेंट का ऑप्शन हो, वहाँ उसे
            चालू कर सकते हैं: हाँ कहने से पहले तारीख़ें और रकम दिखती हैं, और फिर हर महीने का पैसा अपने आप कटता है, जब तक आप उसे
            बंद न करें। उसे कभी भी डेस्क के पेमेंट वाले पेज से या अपने UPI ऐप से बंद कर सकते हैं; चुकाया हुआ महीना पूरा चलता है। पहले से जोड़ा गया महीना चल रहे महीने के बाद शुरू होता है। डेस्क कैलकुलेशन में मदद
            करती है; क्लाइंट को दी गई सलाह आपकी अपनी समझ और ज़िम्मेदारी है। महीना पूरा होने पर भी सेव की हुई कुंडलियाँ आपके अकाउंट में
            रहती हैं।
          </p>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            आप जो रिपोर्ट, कुंडली के चित्र और एक्सेल फ़ाइलें सेव करते हैं, उन पर हल्का सा AstroShivanii लिखा रहता है। इसे हटाना हो तो
            एक बार ₹99 दे सकते हैं: तब वॉटरमार्क तीनों से हट जाता है, और उसकी जगह आपका अपना नाम आता है, या कुछ भी नहीं। यह पेमेंट महीने
            के पेमेंट से अलग है। यह उसी अकाउंट का है जिससे पेमेंट हुआ, और जब तक हम डेस्क चलाते हैं तब तक उसके साथ रहता है, चाहे आप
            बीच में महीना रोककर बाद में लौटें। डेस्क का कोई भी पेमेंट वापस नहीं होता।
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Refund policy</h2>
          <p style={{ marginBottom: "1rem" }}>
            All payments are final, with one exception. For Ask Shivanii Directly: if the answer has not reached the
            WhatsApp number you gave within 24 hours of your payment, message us on WhatsApp and we will return the full
            amount. Every other payment is non-refundable, including before a reading has started. If another reading has
            not been delivered within the stated timeframe, contact us on WhatsApp and we will complete it for you, but
            that payment itself is non-refundable.
          </p>
          <p lang="hi" className="devanagari" style={{ marginBottom: "1rem" }}>
            सभी पेमेंट अंतिम हैं, एक को छोड़कर। “शिवानी जी से सीधे पूछें”: अगर पेमेंट के 24 घंटे के भीतर जवाब आपके दिए हुए
            WhatsApp नंबर पर न पहुंचे, तो हमें WhatsApp पर मैसेज करें और हम पूरा पैसा वापस कर देंगे। बाकी किसी पेमेंट का
            रिफ़ंड नहीं होता, परामर्श शुरू होने से पहले भी नहीं। अगर कोई और परामर्श बताए गए समय में न मिले, तो WhatsApp पर
            मैसेज करें, हम उसे आपके लिए पूरा करेंगे, पर वह पेमेंट वापस नहीं होगा।
          </p>
          <h2 style={{ marginBottom: "0.75rem", fontSize: "1.2rem" }}>Contact</h2>
          <p>For any questions, reach us via the Contact page.</p>
        </div>
      </div>
    </section>
  );
}
