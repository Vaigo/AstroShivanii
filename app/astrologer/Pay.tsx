"use client";
/** The desk's price and the payment for one month. Nothing is debited by itself: every month is paid by hand. */
import { useEffect, useState } from "react";
import ConfirmationEmailNote from "@/components/ConfirmationEmailNote";
import PayPhoneField, { normalizePhone } from "@/components/PayPhoneField";
import { accountReceiptEmail, createPaymentOrder, verifyPayment, type SiteApiError } from "@/lib/api/site";
import { waLink } from "@/lib/config";
import { pickMessageLang } from "@/lib/hindi-labels";
import { fmtDate, TOOLS } from "./data";
import { ask, type Pass } from "./desk";

/** The same numbers as INTRO_MONTHS, INTRO_PRICE_INR and PRICE_INR in GrahaAPI backend/app/site_desk.py, which decides what is charged. */
export const PRICE = { intro: 15, months: 3, full: 36 };

export const untilText = (until: number, hi: boolean) => fmtDate(new Date(until * 1000 + 19800000).toISOString().slice(0, 10), hi);
export const daysLeft = (until: number) => Math.ceil((until * 1000 - Date.now()) / 86400000);

export function PriceLine({ hi }: { hi: boolean }) {
  return <p className="wb-price"><b>₹{PRICE.intro}</b><span>{hi ? `महीना, पहले ${PRICE.months} महीने` : `a month for the first ${PRICE.months} months`}</span><i>{hi ? `उसके बाद ₹${PRICE.full} महीना` : `then ₹${PRICE.full} a month`}</i></p>;
}

export default function Pay({ pass, hi, saved, onPaid }: { pass: Pass; hi: boolean; saved: number; onPaid: (p: Pass) => void }) {
  const say = (h: string, e: string) => (hi ? h : e);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mail, setMail] = useState("");

  useEffect(() => {
    if (document.querySelector('script[src*="checkout.razorpay.com"]')) return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  /** Asks the server, which asks the bank's side too. True when the account now has a month more than before. */
  async function look(): Promise<boolean> {
    try {
      const now = (await ask<{ pass: Pass }>("GET", "desk/pass")).pass;
      if (now.paid_months <= pass.paid_months) return false;
      setMail(accountReceiptEmail()); setBusy(false); setError(""); onPaid(now);
      return true;
    } catch { return false; }
  }

  async function pay() {
    setBusy(true); setError("");
    const unsure = say("पैसे कट गए हों तो एक मिनट बाद यह पेज दोबारा खोलें। डेस्क अपने आप खुल जाएगी।", "If money was taken, open this page again in a minute. The desk will open by itself.");
    try {
      // an earlier try may have been paid after all: never charge twice for one month
      if (await look()) return;
      const order = await createPaymentOrder({ kind: "desk-month", slug: "desk-month", whatsapp: normalizePhone(phone) });
      const box = new window.Razorpay({
        key: order.key_id, amount: order.amount, currency: order.currency, order_id: order.order_id,
        prefill: { contact: normalizePhone(phone), email: accountReceiptEmail() || undefined },
        name: "Astrologer Shivanii", description: "ज्योतिष डेस्क, एक महीना", theme: { color: "#6E1E2A" },
        handler: async (r: unknown) => {
          try { await verifyPayment(r as Parameters<typeof verifyPayment>[0]); } catch { /* look() below settles it */ }
          if (!(await look())) { setBusy(false); setError(say("भुगतान की पुष्टि अभी नहीं हो पाई। ", "The payment is not confirmed yet. ") + unsure); }
        },
        modal: { ondismiss: async () => { if (!(await look())) { setBusy(false); setError(say("भुगतान पूरा नहीं हुआ। ", "The payment was not completed. ") + unsure); } } },
      });
      box.on("payment.failed", () => setError(say("भुगतान नहीं हो पाया। फिर कोशिश करें।", "The payment did not go through. Try again.")));
      box.open();
    } catch (e) {
      setBusy(false);
      setError((e as SiteApiError).code ? pickMessageLang((e as Error).message, hi) : say("भुगतान का पेज अभी नहीं खुला। थोड़ी देर बाद कोशिश करें।", "The payment page did not open. Try again in a while."));
    }
  }

  const running = pass.active && pass.until;
  const next = pass.intro_left ? (pass.paid_months ? say(`इस दाम पर ${pass.intro_left} ${pass.intro_left > 1 ? "महीने" : "महीना"} बाक़ी, फिर ₹${pass.full_price} महीना।`, `${pass.intro_left} month${pass.intro_left > 1 ? "s" : ""} left at this price, then ₹${pass.full_price} a month.`) : say(`पहले ${pass.intro_left} महीने इसी दाम पर, फिर ₹${pass.full_price} महीना।`, `This price for the first ${pass.intro_left} months, then ₹${pass.full_price} a month.`)) : say("एक महीने का दाम।", "The price of one month.");
  return (
    <section className="wb-pay">
      <div className="wb-paywords">
        <h1>{running ? say("अगला महीना जोड़ें", "Add the next month") : pass.paid_months ? say("डेस्क फिर से खोलें", "Open the desk again") : say("डेस्क शुरू करें", "Start your desk")}</h1>
        <p>{running ? say(`आपकी डेस्क ${untilText(pass.until!, hi)} तक खुली है। अभी जोड़ा महीना उसके बाद से गिना जाएगा।`, `Your desk is open until ${untilText(pass.until!, hi)}. A month added now counts from there.`)
          : pass.until ? say(`आपका महीना ${untilText(pass.until, hi)} को पूरा हो गया।`, `Your month ended on ${untilText(pass.until, hi)}.`) : say(`सभी ${TOOLS.length} टूल और आपके नाम से PDF रिपोर्ट, एक ही दाम में।`, `All ${TOOLS.length} tools and PDF reports under your own name, at one price.`)}</p>
        <ul>
          <li>{say("अपने आप कोई पैसा नहीं कटता। हर महीना आप खुद जोड़ते हैं।", "Nothing is charged automatically. You add every month yourself.")}</li>
          <li>{say("भुगतान होते ही डेस्क उसी समय खुल जाती है।", "The desk opens the moment you have paid.")}</li>
          <li>{say("महीना पूरा होने पर भी सेव की हुई कुंडलियाँ रहती हैं। उन्हें कभी भी देखें, डाउनलोड करें या हटाएँ।", "Your saved charts stay after the month ends. See, download or delete them at any time.")}{saved > 0 && !running && say(` अभी ${saved} सेव हैं, ऊपर कुंडली के नाम पर दबाएँ।`, ` ${saved} saved now: press the chart's name above.`)}</li>
          <li>{say("भुगतान वापस नहीं होता।", "Payments are not refunded.")}</li>
        </ul>
      </div>
      <div className="tu-paywall">
        <div className="tu-paywall-price">₹{pass.price}</div>
        <div className="tu-paywall-sub">{next}</div>
        <PayPhoneField isHi={hi} value={phone} onChange={setPhone} idPrefix="desk" />
        <button type="button" className="btn btn-primary" onClick={() => void pay()} disabled={busy || !normalizePhone(phone)}>
          {busy ? say("भुगतान खुल रहा है", "Opening the payment") : say(`₹${pass.price} देकर एक महीना जोड़ें`, `Pay ₹${pass.price} for one month`)}
        </button>
        {error && <p className="wb-payerr" role="alert">{error} <a href={waLink("नमस्ते, ज्योतिष डेस्क के भुगतान में मदद चाहिए।")} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>}
      </div>
      <ConfirmationEmailNote email={mail} isHi={hi} />
    </section>
  );
}
