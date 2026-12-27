"use client";
/** One payment on the desk: the order, the payment window, and then the server's word that it is paid. Used for a month, for the month that pays itself, and for the mark. */
import { useEffect, useState } from "react";
import { normalizePhone } from "@/components/PayPhoneField";
import { accountReceiptEmail, createPaymentOrder, verifyPayment, type SiteApiError } from "@/lib/api/site";
import { pickMessageLang } from "@/lib/hindi-labels";
import { ask, type Mark, type Pass } from "./desk";

export interface Paid { pass: Pass; mark: Mark }
/** `what`: said in the payment window. `later`: what happens by itself when the payment shows up late.
 *  `has`: does the account have it now? It is asked before every order too, so nobody pays twice for one thing. */
export function useCheckout({ kind, what, later, hi, has }: { kind: "desk-month" | "desk-mark"; what: string; later: string; hi: boolean; has: (now: Paid) => boolean }) {
  const say = (h: string, e: string) => (hi ? h : e);
  const [phone, setPhone] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");

  useEffect(() => {
    if (document.querySelector('script[src*="checkout.razorpay.com"]')) return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  /** Asks the server, which asks the bank's side too. */
  async function look(): Promise<boolean> {
    try {
      if (!has(await ask<Paid>("GET", "desk/pass"))) return false;
      setBusy(false); setError("");
      return true;
    } catch { return false; }
  }

  /** `auto`: the customer agrees to a payment every month instead of making one. */
  async function pay(auto = false) {
    setBusy(true); setError("");
    const unsure = say("पैसे कट गए हों तो एक मिनट बाद यह पेज दोबारा खोलें। ", "If money was taken, open this page again in a minute. ") + later;
    try {
      // an earlier try may have been paid after all
      if (await look()) return;
      const { key_id: key, ...order } = auto ? await ask<{ subscription_id: string; key_id: string }>("POST", "desk/autopay") : await createPaymentOrder({ kind, slug: kind, whatsapp: normalizePhone(phone) });
      const box = new window.Razorpay({
        key, ...order,
        prefill: { contact: normalizePhone(phone), email: accountReceiptEmail() || undefined },
        name: "Astrologer Shivanii", description: auto ? "ज्योतिष डेस्क, हर महीने अपने आप" : what, theme: { color: "#6E1E2A" },
        handler: async (r: unknown) => {
          if (!auto) try { await verifyPayment(r as Parameters<typeof verifyPayment>[0]); } catch { /* look() below settles it */ }
          let done = await look();
          for (let n = 0; auto && !done && n < 6; n++) { await new Promise((go) => setTimeout(go, 2500)); done = await look(); } // the bank's side takes a few seconds to write it down
          if (!done) { setBusy(false); setError(say("भुगतान की पुष्टि अभी नहीं हो पाई। ", "The payment is not confirmed yet. ") + unsure); }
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
  return { phone, setPhone, busy, error, pay };
}
