"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MONEY_BACK } from "@/lib/trust";
import { useI18n } from "@/lib/i18n";
import PatrikaFrame from "@/components/PatrikaFrame";
import Divider from "@/components/Divider";
import Link from "next/link";
import Icon from "@/components/Icon";
import { READINGS, readingName, getReading } from "@/lib/readings";
import { accountReceiptEmail, createPaymentOrder, verifyPayment, SiteApiError } from "@/lib/api/site";
import BirthForm from "@/components/BirthForm";
import ConfirmationEmailNote, { deliverableEmail } from "@/components/ConfirmationEmailNote";
import type { BirthRequest } from "@/lib/api/types";
import { pickMessageLang } from "@/lib/hindi-labels";
import { waLink } from "@/lib/config";
import { useKept } from "@/lib/useKept";
import { carriedQuestion, carryQuestion } from "@/lib/askCarry";

const RAZORPAY_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open(): void;
      on(event: string, handler: (response: unknown) => void): void;
    };
  }
}

/** The page's heading. Whoever comes to ask a question sees who answers it. */
function BookHeading({ ask }: { ask: boolean }) {
  const { t, lang } = useI18n();
  const isHi = lang === "hi";
  if (!ask) {
    return (
      <>
        <h1 className="section-heading">{t("book.heading")}</h1>
        <p className="section-heading-hi devanagari">{t("book.headingHi")}</p>
      </>
    );
  }
  return (
    <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/shivanii-profile-240.webp" alt={isHi ? "ज्योतिषी शिवानी" : "Astrologer Shivanii"} width={104} height={104} className="soft-cta-face" />
      <h1 className="section-heading" style={{ marginBottom: "0.4rem" }}>{isHi ? "अपना सवाल पूछें" : "Ask your question"}</h1>
      <p className={isHi ? "devanagari" : undefined} style={{ color: "var(--ink-light)", maxWidth: "27rem", margin: "0 auto", lineHeight: 1.7 }}>
        {isHi
          ? "ज्योतिषी शिवानी जी ख़ुद आपकी कुंडली देखकर 24 घंटे में WhatsApp पर जवाब देती हैं।"
          : "Astrologer Shivanii studies your chart herself and answers on WhatsApp within 24 hours."}
      </p>
    </div>
  );
}

function BookForm() {
  const { t, lang } = useI18n();
  const isHi = lang === "hi";
  const params = useSearchParams();
  const initialSlug = params.get("reading") ?? "ask-one-question";

  const [slug, setSlug] = useKept("slug", initialSlug);
  const [name, setName] = useKept("name", "");
  const [email, setEmail] = useKept("email", "");
  const [whatsapp, setWhatsapp] = useKept("whatsapp", "");
  const [dob, setDob] = useKept("dob", "");
  const [tob, setTob] = useKept("tob", "");
  const [birthPlace, setBirthPlace] = useKept<BirthRequest | null>("birthPlace", null);
  // Every reading but the PDF report is cast by Shivanii herself, so the city's
  // name is enough: it travels with the notes, which reach her order email.
  const [city, setCity] = useKept("city", "");
  const [partner, setPartner] = useKept("partner", { dob: "", tob: "", city: "" });
  const [gender, setGender] = useKept<"male" | "female" | "">("gender", "");
  // The question typed under a tarot result comes along; it is taken once, so a later visit starts empty.
  const [brought] = useKept("brought", carriedQuestion());
  const [notes, setNotes] = useKept("notes", brought);
  useEffect(() => { carryQuestion(""); }, []);
  const [wantsReceipt, setWantsReceipt] = useKept("wantsReceipt", false);
  const [callSlot, setCallSlot] = useKept("callSlot", "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  // Where the backend emails this booking's confirmation: the email typed
  // above ("" when it is not a sendable address, so no note is shown).
  const [confirmationTo, setConfirmationTo] = useState("");
  const [error, setError] = useState("");

  // A refresh right after paying must show the confirmation again, not the
  // pre-filled payment form (which invites a double payment). The receipt is
  // kept for 12 hours in this tab's session.
  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("book-success");
      if (saved) {
        const s = JSON.parse(saved);
        if (s.slug && Date.now() - (s.at ?? 0) < 12 * 3600 * 1000) {
          setSlug(s.slug);
          // eslint-disable-next-line react-hooks/set-state-in-effect -- restores the receipt from sessionStorage, browser-only, so it is read after hydration
          setConfirmationTo(typeof s.email === "string" ? deliverableEmail(s.email) : "");
          setSuccess(true);
        } else {
          window.sessionStorage.removeItem("book-success");
        }
      }
    } catch { /* corrupted state — start fresh */ }
  }, [setSlug]);

  const reading = getReading(slug);
  const isLive = slug === "live-consultation";
  // The deluxe kundli PDF report generates automatically from an exact
  // chart — it needs real lat/lon/timezone, not just a date, plus gender
  // for correct Hindi grammar and spouse-karaka selection in the report.
  const isKundliReport = slug === "birth-chart";
  // Ask-Shivanii-directly: the question IS the product — an order without
  // one is unfulfillable, so the notes field becomes a required question box.
  const isAskQuestion = slug === "ask-one-question";
  // Whoever came to ask one question sees no list of other readings above it.
  const askOnly = isAskQuestion && initialSlug === "ask-one-question";
  // Matching needs the other person's birth details as well.
  const isMatching = slug === "marriage-matching";

  function orderNotes(): string {
    if (isKundliReport) return notes;
    return [
      `[Birth place: ${city.trim()}]`,
      isMatching ? `[Partner: ${[partner.dob, partner.tob, partner.city.trim()].filter(Boolean).join(", ")}]` : "",
      notes.trim(),
      isLive && callSlot.trim() ? `[Call slot: ${callSlot.trim()}]` : "",
    ].filter(Boolean).join("\n");
  }

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reading) return;
    // The answer goes to this number and the email is optional here, so a number that is too short must not pass.
    if (isAskQuestion && whatsapp.replace(/\D/g, "").length < 10) {
      setError(isHi ? "WhatsApp नंबर पूरा लिखें, जवाब इसी नंबर पर आएगा।" : "Please write the full WhatsApp number, the answer comes there.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      /* 1. Server creates the Razorpay order — price comes from the server's
         own price list AND the booking is recorded for history/admin. */
      let order;
      try {
        order = await createPaymentOrder({
          kind: "booking", slug, name, email, whatsapp,
          dob: isKundliReport ? (birthPlace?.dob ?? "") : dob,
          tob: isKundliReport ? (birthPlace?.tob ?? "") : tob,
          notes: orderNotes(),
          ...(isKundliReport && birthPlace
            ? { lat: birthPlace.lat, lon: birthPlace.lon, tz: birthPlace.tz, gender: gender || undefined }
            : {}),
        });
      } catch (err) {
        // Never surface raw API error codes at the payment moment.
        void err;
        throw new Error(
          isHi
            ? "ऑनलाइन पेमेंट अभी चालू नहीं है। थोड़ी देर बाद फिर से कोशिश करें।"
            : "Online payment isn't available right now. Please try again in a moment."
        );
      }

      /* 2. Open Razorpay Checkout (only the public key reaches the browser) */
      const rzp = new window.Razorpay({
        key: order.key_id || RAZORPAY_KEY,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: "Astrologer Shivanii",
        description: readingName(slug, "en"),
        prefill: { name, email, contact: whatsapp },
        theme: { color: "#6E1E2A" },
        handler: async (response: unknown) => {
          const r = response as { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
          /* 3. Verify the signature server-side — marks the booking 'paid' */
          try {
            await verifyPayment(r);
            const to = deliverableEmail(email) || accountReceiptEmail(); // the server picks the address in the same order
            setConfirmationTo(to);
            setSuccess(true);
            try { window.sessionStorage.setItem("book-success", JSON.stringify({ slug, at: Date.now(), email: to })); } catch { /* non-fatal */ }
          } catch (err) {
            setError(err instanceof SiteApiError ? err.message
              : (isHi ? "पेमेंट वेरिफ़ाई करने में प्रॉब्लम — WhatsApp पर कॉन्टैक्ट करें" : "Verification issue — please contact us on WhatsApp"));
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError(isHi
              ? "Checkout बंद हो गया। अगर आपने पेमेंट पूरा किया है और वह यहां नहीं दिख रहा, तो WhatsApp पर मैसेज करें, हम इसे सुलझा देंगे।"
              : "Checkout closed. If you completed a payment and it isn't reflected here, message us on WhatsApp and we'll sort it out.");
          },
        },
      });

      rzp.on("payment.failed", () => {
        setError(
          isHi
            ? "पेमेंट फ़ेल रहा। फिर से कोशिश करें।"
            : "Payment failed. Please try again."
        );
        setLoading(false);
      });

      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("form.error"));
      setLoading(false);
    }
  }

  if (success) {
    return (
      <>
      <BookHeading ask={false} />
      <PatrikaFrame style={{ textAlign: "center", padding: "3rem" }}>
        <div className="contact-icon" style={{ marginBottom: "1rem" }}>
          <Icon name="check" size={28} />
        </div>
        <h2 style={{ marginBottom: "0.75rem" }} className={isHi ? "devanagari" : undefined}>
          {isKundliReport
            ? (isHi ? "पेमेंट सफल — आपकी रिपोर्ट तैयार हो रही है" : "Payment successful — your report is being prepared")
            : (isHi ? "बुकिंग कन्फ़र्म हो गई!" : "Booking Confirmed!")}
        </h2>
        {!isKundliReport && (
          <p style={{ color: "var(--ink-light)", marginBottom: "1.25rem" }}>
            {t("book.success")}
          </p>
        )}
        <ConfirmationEmailNote email={confirmationTo} isHi={isHi} style={{ margin: "0 auto 1.25rem" }} />
        {/* What happens next — kills the "did it actually work?" anxiety */}
        <ol
          className={isHi ? "devanagari" : undefined}
          style={{
            textAlign: "left", maxWidth: "420px", margin: "0 auto 1.5rem",
            paddingLeft: "1.4rem", color: "var(--ink-light)", fontSize: "0.9rem",
            lineHeight: 1.7, display: "grid", gap: "0.4rem",
          }}
        >
          {isKundliReport ? (
            <>
              <li>{isHi ? "आपकी कुंडली के सभी 27 खंड अभी तैयार किए जा रहे हैं — इसमें कुछ मिनट लगेंगे।" : "All 27 sections of your kundli are being prepared now — this takes a few minutes."}</li>
              <li>{isHi ? "तैयार होते ही शिवानी जी इसे आख़िरी मंज़ूरी देंगी।" : "Once ready, Shivanii gives it her final sign-off."}</li>
              <li>{isHi ? "मंज़ूरी मिलते ही आपके \"मेरा अकाउंट\" पेज पर डाउनलोड बटन दिखेगा — हम आपको ईमेल और WhatsApp पर बता देंगे।" : "As soon as it's approved, a download button appears on your Account page — we'll notify you by email and on WhatsApp."}</li>
            </>
          ) : isAskQuestion ? (
            <>
              <li>{isHi ? "आपका सवाल शिवानी जी तक पहुंच गया है।" : "Your question has reached Shivanii."}</li>
              <li>{isHi ? "वे आपकी कुंडली देखकर 24 घंटे के भीतर आपके WhatsApp नंबर पर जवाब भेजेंगी।" : "She studies your chart and sends her answer to your WhatsApp within 24 hours."}</li>
            </>
          ) : (
            <>
              <li>{isHi ? "आपकी बुकिंग शिवानी जी तक पहुंच गई है।" : "Your booking has reached Shivanii."}</li>
              <li>{isHi ? "वे 24 घंटे के भीतर आपके WhatsApp नंबर पर मैसेज करेंगी।" : "She will message you on WhatsApp within 24 hours."}</li>
              <li>{isHi ? "परामर्श 24–48 घंटे में मिलेगा (लाइव कॉल का समय आपसी सहमति से तय होगा)।" : "Your reading arrives in 24–48 hours (live calls are scheduled together)."}</li>
            </>
          )}
        </ol>
        {isKundliReport && (
          <Link href="/account" className="btn btn-primary" style={{ marginBottom: "0.75rem" }}>
            {isHi ? "मेरा अकाउंट देखें" : "Go to My Account"}
          </Link>
        )}
        <Link href="/" className={isKundliReport ? "btn btn-ghost" : "btn btn-primary"}>{isHi ? "होम पर वापस जाएं" : "Back to Home"}</Link>
        <p style={{ marginTop: "1rem" }}>
          <button
            type="button"
            onClick={() => {
              try { window.sessionStorage.removeItem("book-success"); } catch { /* non-fatal */ }
              setSuccess(false);
            }}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.8rem", color: "var(--maroon)", fontWeight: 600, textDecoration: "underline" }}
          >
            {isHi ? "एक और बुकिंग करें" : "Book another reading"}
          </button>
        </p>
      </PatrikaFrame>
      </>
    );
  }

  const notesField = (
    <div className="form-group">
      <label className="form-label" htmlFor="notes">
        {isAskQuestion
          ? (isHi ? "शिवानी जी से आपका सवाल *" : "Your question for Shivanii *")
          : t("book.notes")}
      </label>
      <textarea
        id="notes"
        className="form-input"
        rows={isAskQuestion ? 4 : 3}
        maxLength={3000}
        placeholder={isAskQuestion
          ? (isHi
              ? "जैसे: क्या मुझे यह नौकरी का ऑफर लेना चाहिए? / क्या यह रिश्ता आगे बढ़ाना ठीक रहेगा? — जितना खुलकर लिखेंगे, जवाब उतना सही मिलेगा"
              : "e.g. Should I take this job offer? / Is this relationship right to move forward with? — the more openly you write, the more precise her answer")
          : (isHi ? "कोई खास विषय जिस पर शिवानी जी ध्यान दें?" : "Any specific area you want Shivanii to focus on?")}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        required={isAskQuestion}
        style={{ resize: "vertical" }}
      />
      {isAskQuestion && (
        <span className={`form-hint${isHi ? " devanagari" : ""}`}>
          {brought && notes === brought
            ? (isHi ? "आपका सवाल यहां आ गया है। चाहें तो थोड़ा और लिख दें।" : "Your question is here already. Add a little more if you like.")
            : isHi
            ? "यह सवाल सीधे शिवानी जी के पास जाता है।"
            : "This goes straight to Shivanii."}
        </span>
      )}
    </div>
  );

  const whatsappField = (
    <div className="form-group">
      <label className="form-label" htmlFor="whatsapp">{t("book.whatsapp")}</label>
      <input id="whatsapp" type="tel" className="form-input" autoComplete="tel" required maxLength={20} placeholder="+91 9XXXXXXXXX" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
    </div>
  );

  return (
    <>
    <BookHeading ask={isAskQuestion} />
    <PatrikaFrame>
      <form onSubmit={handleSubmit}>
        {/* Reading selector */}
        {!askOnly && <div className="form-group">
          <label className="form-label" htmlFor="reading">{t("book.selectReading")}</label>
          <select
            id="reading"
            className="form-select"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          >
            {READINGS.map((r) => (
              <option key={r.slug} value={r.slug}>
                {readingName(r.slug, lang)} — ₹{r.priceINR.toLocaleString("en-IN")}
              </option>
            ))}
          </select>
        </div>}

        {/* a visitor who came to ask writes the question first, the details after it */}
        {isAskQuestion && notesField}

        {!isAskQuestion && <Divider />}

        {/* Contact details */}
        <div className="form-2col">
          <div className="form-group">
            <label className="form-label" htmlFor="name">{t("book.name")}</label>
            <input id="name" type="text" className="form-input" autoComplete="name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {isAskQuestion ? whatsappField : (
            <div className="form-group">
              <label className="form-label" htmlFor="email">{t("book.email")}</label>
              <input id="email" type="email" className="form-input" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          )}
        </div>

        {!isAskQuestion && whatsappField}

        {/* Birth details */}
        {!isAskQuestion && <Divider />}
        {isKundliReport ? (
          <>
            <BirthForm keep="birth" embedded onChange={setBirthPlace} />
            <div className="form-group">
              <label className="form-label" htmlFor="gender">{isHi ? "लिंग (सही व्याकरण और एनालिसिस के लिए)" : "Gender (for correct grammar & analysis in the report)"}</label>
              <select id="gender" className="form-select" value={gender} onChange={(e) => setGender(e.target.value as "male" | "female" | "")}>
                <option value="">{isHi ? "चुनें" : "Select"}</option>
                <option value="male">{isHi ? "पुरुष" : "Male"}</option>
                <option value="female">{isHi ? "महिला" : "Female"}</option>
              </select>
            </div>
          </>
        ) : (
          <>
            <div className="form-2col">
              <div className="form-group">
                <label className="form-label" htmlFor="dob">{t("form.dob")}</label>
                <input id="dob" type="date" className="form-input" required value={dob} onChange={(e) => setDob(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tob">{t("form.tobOptional")}</label>
                <input id="tob" type="time" className="form-input" value={tob} onChange={(e) => setTob(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="city">{isHi ? "जन्म स्थान (शहर)" : "Place of birth (city)"}</label>
              <input id="city" type="text" className="form-input" required maxLength={80} placeholder={isHi ? "जैसे: कानपुर, उत्तर प्रदेश" : "e.g. Kanpur, Uttar Pradesh"} value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            {isMatching && (
              <>
                <div className="form-2col">
                  <div className="form-group">
                    <label className="form-label" htmlFor="partnerDob">{isHi ? "दूसरे व्यक्ति की जन्म तिथि" : "Other person's date of birth"}</label>
                    <input id="partnerDob" type="date" className="form-input" required value={partner.dob} onChange={(e) => setPartner({ ...partner, dob: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="partnerTob">{isHi ? "दूसरे व्यक्ति का जन्म समय (ऑप्शनल)" : "Other person's time of birth (optional)"}</label>
                    <input id="partnerTob" type="time" className="form-input" value={partner.tob} onChange={(e) => setPartner({ ...partner, tob: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="partnerCity">{isHi ? "दूसरे व्यक्ति का जन्म स्थान (शहर)" : "Other person's place of birth (city)"}</label>
                  <input id="partnerCity" type="text" className="form-input" required maxLength={80} value={partner.city} onChange={(e) => setPartner({ ...partner, city: e.target.value })} />
                </div>
              </>
            )}
          </>
        )}

        {isLive && (
          <div className="form-group">
            <label className="form-label" htmlFor="callSlot">{t("book.callSlot")}</label>
            <input id="callSlot" type="text" className="form-input" maxLength={120} placeholder="e.g. Weekday evenings 7-9 PM IST" value={callSlot} onChange={(e) => setCallSlot(e.target.value)} />
          </div>
        )}

        {!isAskQuestion && notesField}

        {/* The answer comes on WhatsApp, so the email is only for the receipt and nobody has to give it. */}
        {isAskQuestion && (wantsReceipt ? (
          <div className="form-group">
            <label className="form-label" htmlFor="email">{isHi ? "ईमेल, रसीद के लिए (ज़रूरी नहीं)" : "Email for the receipt (optional)"}</label>
            <input id="email" type="email" className="form-input" autoComplete="email" maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        ) : (
          <p style={{ marginBottom: "1rem" }}>
            <button type="button" className={isHi ? "book-link devanagari" : "book-link"} onClick={() => setWantsReceipt(true)}>
              {isHi ? "रसीद ईमेल पर भी चाहिए?" : "Want the receipt by email too?"}
            </button>
          </p>
        ))}

        {error && <p className="form-error" style={{ marginBottom: "1rem" }}>{pickMessageLang(error, isHi)}</p>}

        {/* Order summary — the user should see exactly what they're paying for
            BEFORE the pay button, not only inside its label. */}
        {reading && (
          <div
            className={isHi ? "devanagari" : undefined}
            style={{
              background: "rgba(201,154,58,0.08)",
              border: "1px solid rgba(201,154,58,0.35)",
              borderRadius: "2px",
              padding: "0.8rem 1rem",
              marginBottom: "1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "0.75rem",
              flexWrap: "wrap",
              fontSize: "0.9rem",
            }}
          >
            <span>
              <strong style={{ color: "var(--maroon-deep)" }}>{readingName(slug, lang)}</strong>
              <span style={{ color: "var(--muted)", display: "block", fontSize: "0.78rem" }}>
                {isLive
                  ? (isHi ? "30 मिनट लाइव — बुकिंग के बाद समय तय होगा" : "30 min live — slot scheduled after booking")
                  : isKundliReport
                  ? (isHi ? "पेमेंट के कुछ ही मिनटों में तैयार, शिवानी जी की आख़िरी मंज़ूरी के साथ आपके अकाउंट में" : "Ready within minutes of payment, in your account after Shivanii's final sign-off")
                  : isAskQuestion
                  ? (isHi ? "24 घंटे में WhatsApp पर" : "Answered on WhatsApp within 24 hours")
                  : (isHi ? "24–48 घंटे में WhatsApp/ईमेल पर" : "Delivered on WhatsApp/email in 24–48 hrs")}
              </span>
            </span>
            <strong style={{ color: "var(--maroon-deep)", fontSize: "1.15rem", whiteSpace: "nowrap" }}>
              ₹{reading.priceINR.toLocaleString("en-IN")}
            </strong>
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading || (isKundliReport && !birthPlace) || (isAskQuestion && !notes.trim())} style={{ width: "100%", fontSize: "1.05rem", padding: "0.9rem 0.75rem" }}>
          {loading ? t("book.paying") : `${t("book.pay")} — ₹${reading?.priceINR.toLocaleString("en-IN") ?? ""}`}
        </button>

        {isAskQuestion && (
          <p className={isHi ? "devanagari" : undefined} style={{ textAlign: "center", fontSize: "0.95rem", fontWeight: 600, color: "var(--maroon-deep)", marginTop: "0.75rem" }}>
            {isHi ? MONEY_BACK.hi : MONEY_BACK.en}
          </p>
        )}
        <p style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--muted)", marginTop: "0.75rem" }}>
          {t("book.secureNote")}
        </p>
        {!isKundliReport && (
          <p className={isHi ? "devanagari" : undefined} style={{ textAlign: "center", fontSize: "0.92rem", marginTop: "0.9rem" }}>
            <a
              href={waLink(isHi
                ? `नमस्ते शिवानी जी! मैं "${readingName(slug, "hi")}" बुक करने से पहले 10 मिनट की मुफ़्त बात करना चाहता/चाहती हूं।`
                : `Namaste Shivanii ji! Before I book "${readingName(slug, "en")}" I would like the free 10-minute talk.`)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--maroon)", fontWeight: 600 }}
            >
              {isHi ? "पहले बात करनी है? 10 मिनट मुफ़्त, WhatsApp पर समय लें" : "Want to talk first? 10 minutes free, fix a time on WhatsApp"}
            </a>
          </p>
        )}
        {askOnly && (
          <p className={isHi ? "devanagari" : undefined} style={{ textAlign: "center", fontSize: "0.85rem", marginTop: "0.6rem" }}>
            <Link href="/readings" style={{ color: "var(--muted)", textDecoration: "underline" }}>
              {isHi ? "बाकी परामर्श और उनके दाम देखें" : "See the other readings and prices"}
            </Link>
          </p>
        )}
      </form>
    </PatrikaFrame>
    </>
  );
}

export default function BookPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "700px" }}>
        <Suspense fallback={<><BookHeading ask /><div className="spinner" /></>}>
          <BookForm />
        </Suspense>
      </div>
    </section>
  );
}
