"use client";

import { useState } from "react";
import { deliverableEmail } from "@/components/ConfirmationEmailNote";

/** An empty field is fine: a buyer without a login may leave it out and gets no receipt by email. */
export const emailIsFine = (typed: string) => typed.trim() === "" || deliverableEmail(typed) !== "";

/** The optional email field of a paywall, beside PayPhoneField. The receipt goes to this address; a mistake is
 *  pointed out only once the buyer has left the field, never while they are still typing. */
export default function PayEmailField({
  isHi, value, onChange, idPrefix = "pay",
}: {
  isHi: boolean;
  value: string;
  onChange: (v: string) => void;
  idPrefix?: string;
}) {
  const [left, setLeft] = useState(false);
  const wrong = left && !emailIsFine(value);
  const id = `${idPrefix}-email`;
  const text = isHi ? " devanagari" : "";
  return (
    <div style={{ margin: "0 0 0.75rem", textAlign: "left" }}>
      <label htmlFor={id} className={text.trim() || undefined}
        style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--gold-pale)", marginBottom: "0.35rem" }}>
        {isHi ? "ईमेल (ज़रूरी नहीं)" : "Email (optional)"}
      </label>
      <input id={id} type="email" inputMode="email" autoComplete="email" className="form-input" placeholder="name@gmail.com"
        maxLength={120} value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setLeft(false)} onBlur={() => setLeft(true)}
        aria-invalid={wrong || undefined} aria-describedby={`${id}-hint`} style={{ width: "100%" }} />
      <span id={`${id}-hint`} className={`form-hint${text}`} style={{ display: "block", marginTop: "0.3rem", color: wrong ? "#ffd7c9" : "var(--gold-pale)", opacity: wrong ? 1 : 0.85 }}>
        {wrong
          ? (isHi ? "यह ईमेल सही नहीं लग रहा। ठीक कर दें, या खाली छोड़ दें।" : "This email doesn't look right. Correct it, or leave it empty.")
          : (isHi ? "पेमेंट की रसीद इसी ईमेल पर आएगी।" : "Your payment receipt comes to this address.")}
      </span>
    </div>
  );
}
