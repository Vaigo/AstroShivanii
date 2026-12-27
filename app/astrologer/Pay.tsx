"use client";
/** The desk's price and the payment for one month. Nothing is debited by itself: every month is paid by hand. */
import { useState } from "react";
import ConfirmationEmailNote from "@/components/ConfirmationEmailNote";
import PayPhoneField, { normalizePhone } from "@/components/PayPhoneField";
import { accountReceiptEmail } from "@/lib/api/site";
import { OFF, Was } from "@/components/DeskPromo";
import { DESK_PRICE as PRICE, waLink } from "@/lib/config";
import { useCheckout } from "./checkout";
import { fmtDate, TOOLS } from "./data";
import { useMark, type Pass } from "./desk";
import { BRAND } from "./download";

export const untilText = (until: number, hi: boolean) => fmtDate(new Date(until * 1000 + 19800000).toISOString().slice(0, 10), hi);
export const daysLeft = (until: number) => Math.ceil((until * 1000 - Date.now()) / 86400000);

const SAVED = (PRICE.full - PRICE.intro) * PRICE.months;
const Offer = ({ hi }: { hi: boolean }) => <p className="wb-offer"><b>{hi ? "शुरुआती ऑफ़र" : "Intro offer"}</b><span>{hi ? `${OFF}% कम` : `${OFF}% off`}</span></p>;

export function PriceLine({ hi }: { hi: boolean }) {
  return <div className="wb-price">
    <Offer hi={hi} />
    <p><Was full={PRICE.full} now={PRICE.intro} hi={hi} /> <span>{hi ? `महीना, पहले ${PRICE.months} महीने` : `a month for the first ${PRICE.months} months`}</span></p>
    <p>{hi ? `${PRICE.months} महीनों में ₹${SAVED} की बचत। उसके बाद ₹${PRICE.full} महीना।` : `You save ₹${SAVED} over ${PRICE.months} months. Then ₹${PRICE.full} a month.`}</p>
  </div>;
}

/** Said before anybody pays: whose mark the files carry, and what it costs to take it off. */
export const MarkLine = ({ hi }: { hi: boolean }) => <>{hi ? `रिपोर्ट पर सबसे ऊपर आपका नाम छपता है, और पन्नों के पीछे हल्का सा ${BRAND}। चाहें तो एक बार ₹${PRICE.mark} देकर उसे हटा सकते हैं, यह ज़रूरी नहीं है।` : `Your name is printed at the top of the report, and a light ${BRAND} across the pages. You can take it off with one payment of ₹${PRICE.mark}; you do not have to.`}</>;

export default function Pay({ pass, hi, saved, onPaid }: { pass: Pass; hi: boolean; saved: number; onPaid: (p: Pass) => void }) {
  const say = (h: string, e: string) => (hi ? h : e), mark = useMark();
  const [mail, setMail] = useState("");
  const { phone, setPhone, busy, error, pay } = useCheckout({
    kind: "desk-month", hi, what: "ज्योतिष डेस्क, एक महीना", later: say("डेस्क अपने आप खुल जाएगी।", "The desk will open by itself."),
    has: (now) => { if (now.pass.paid_months <= pass.paid_months) return false; setMail(accountReceiptEmail()); onPaid(now.pass); return true; },
  });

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
          {!mark?.open && <li><MarkLine hi={hi} /></li>}
          <li>{say("भुगतान वापस नहीं होता।", "Payments are not refunded.")}</li>
        </ul>
      </div>
      <div className="tu-paywall">
        {pass.price < pass.full_price && <Offer hi={hi} />}
        <div className="tu-paywall-price">{pass.price < pass.full_price ? <Was full={pass.full_price} now={pass.price} hi={hi} /> : `₹${pass.price}`}</div>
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
