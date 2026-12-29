"use client";

import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import PayPhoneField, { normalizePhone } from "@/components/PayPhoneField";
import PayEmailField, { emailIsFine } from "@/components/PayEmailField";
import ConfirmationEmailNote, { deliverableEmail } from "@/components/ConfirmationEmailNote";
import {
  accountReceiptEmail, createPaymentOrder, ebookDownloadUrl, fetchEbookStatus, getStoredUser, verifyPayment,
} from "@/lib/api/site";
import { waLink } from "@/lib/config";
import { EBOOK_PRICE } from "@/lib/rashifal2027";
import css from "@/app/rashifal-2027/ebook.module.css";

// The order id stays on this device, so the buyer finds the download again on a later visit, and a UPI payment
// finished after the page was closed or reloaded is still picked up (the server asks the payment gateway).
const keyOf = (slug: string) => `as-ebook-2027-${slug}`;
const remember = (slug: string, id: string) => { try { localStorage.setItem(keyOf(slug), id); } catch { /* storage off */ } };
const recall = (slug: string) => { try { return localStorage.getItem(keyOf(slug)) ?? ""; } catch { return ""; } };

export default function EbookBuy({ slug, nameHi, spoken, idPrefix = "ebook" }: {
  slug: string; nameHi: string; spoken: string; idPrefix?: string;
}) {
  const { lang } = useI18n();
  const isHi = lang === "hi";
  const say = (hi: string, en: string) => (isHi ? hi : en);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [paidId, setPaidId] = useState("");
  const [mailTo, setMailTo] = useState("");

  const check = useCallback(async (id: string) => {
    try {
      const s = await fetchEbookStatus(id);
      if (s.paid) setPaidId(id);
      return s.paid;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const id = recall(slug);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the login is in localStorage, read after hydration
    setEmail(accountReceiptEmail());
    if (id) void check(id);
    if (document.querySelector('script[src*="checkout.razorpay.com"]')) return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, [slug, check]);

  async function pay() {
    setPaying(true);
    setError("");
    try {
      // an earlier try on this device may have been paid after all: never charge twice for one book
      const earlier = recall(slug);
      if (earlier && await check(earlier)) { setPaying(false); return; }
      const price = `rashifal-2027-${slug}`;
      const typed = deliverableEmail(email);
      const order = await createPaymentOrder({
        kind: "rashifal-2027", slug: price, whatsapp: normalizePhone(phone), ...(typed ? { email: typed } : {}),
      });
      const receiptTo = typed || accountReceiptEmail();      // the server picks the address in the same order
      const known = typed || getStoredUser()?.email;
      const rzp = new window.Razorpay({
        key: order.key_id, amount: order.amount, currency: order.currency, order_id: order.order_id,
        prefill: { contact: normalizePhone(phone), ...(known ? { email: known } : {}) },
        name: "Astrologer Shivanii", description: `${nameHi} राशिफल 2027 — PDF`,
        theme: { color: "#6E1E2A" },
        handler: async (response: unknown) => {
          const r = response as { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
          try {
            await verifyPayment(r);
            setPaidId(r.razorpay_order_id);
            setMailTo(receiptTo);
          } catch {
            if (await check(r.razorpay_order_id)) {
              setMailTo(receiptTo);
            } else {
              setError(say("पेमेंट कन्फ़र्म नहीं हो पाया। थोड़ी देर में यह पेज दोबारा खोलें, या WhatsApp पर बताएं।",
                "We couldn't confirm the payment. Open this page again in a moment, or tell us on WhatsApp."));
            }
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: async () => {
            const paid = await check(order.order_id);
            setPaying(false);
            if (paid) {
              setMailTo(receiptTo);
            } else {
              setError(say("पेमेंट पूरा नहीं हुआ। पैसे कट गए हों, तो थोड़ी देर में यह पेज दोबारा खोलें।",
                "The payment wasn't completed. If money was deducted, open this page again in a moment."));
            }
          },
        },
      });
      rzp.on("payment.failed", () => setError(say("पेमेंट फ़ेल रहा — फिर से कोशिश करें", "Payment failed — please try again")));
      remember(slug, order.order_id);
      rzp.open();
    } catch {
      setPaying(false);
      setError(say("ऑनलाइन पेमेंट अभी नहीं खुल पाया — थोड़ी देर बाद कोशिश करें", "Payment couldn't open right now — please try again in a moment"));
    }
  }

  const hiClass = isHi ? "devanagari" : undefined;

  if (paidId) {
    return (
      <div className={css.ready} role="status">
        <p className={hiClass}><strong>{say(`आपकी ${nameHi} राशिफल 2027 PDF तैयार है।`, `Your ${spoken} Rashifal 2027 PDF is ready.`)}</strong></p>
        <a className="btn btn-primary" style={{ width: "100%" }} href={ebookDownloadUrl(paidId)}>
          {say("PDF डाउनलोड करें", "Download PDF")}
        </a>
        <p className={hiClass} style={{ margin: ".9rem 0 0", fontSize: ".85rem" }}>
          {say("PDF अपने फ़ोन में सेव कर लें। इसी फ़ोन से यह पेज दोबारा खोलेंगे, तब भी यह बटन मिलेगा।",
            "Save the PDF on your phone. This button is also here when you open this page again on the same phone.")}
        </p>
        <ConfirmationEmailNote email={mailTo} isHi={isHi} />
      </div>
    );
  }

  return (
    <div className={`tu-paywall ${css.buy}`}>
      <div className="tu-paywall-price">₹{EBOOK_PRICE}</div>
      <div className={`tu-paywall-sub${isHi ? " devanagari" : ""}`}>
        {say(`${nameHi} राशि की पूरी PDF · पेमेंट के तुरंत बाद डाउनलोड`, `The full ${spoken} PDF (in Hindi) · download right after payment`)}
      </div>
      <PayPhoneField isHi={isHi} value={phone} onChange={setPhone} idPrefix={idPrefix} />
      <PayEmailField isHi={isHi} value={email} onChange={setEmail} idPrefix={idPrefix} />
      <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={pay}
        disabled={paying || !normalizePhone(phone) || !emailIsFine(email)}>
        {paying ? say("पेमेंट खुल रहा है…", "Opening payment…") : say(`₹${EBOOK_PRICE} में PDF पाएं — UPI / कार्ड`, `Get the PDF for ₹${EBOOK_PRICE} — UPI / Card`)}
      </button>
      {error && (
        <p className={hiClass} role="alert" style={{ fontSize: ".85rem", color: "#ffd7c9", margin: ".7rem 0 0" }}>
          {error}{" "}
          <a href={waLink(`नमस्ते, ${nameHi} राशिफल 2027 PDF के पेमेंट में मदद चाहिए।`)} target="_blank" rel="noopener noreferrer"
            style={{ color: "var(--gold-bright)", textDecoration: "underline" }}>WhatsApp</a>
        </p>
      )}
    </div>
  );
}
