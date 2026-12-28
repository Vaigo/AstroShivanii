"use client";
/** The desk's price and the two ways to pay it: by itself every month until the customer stops it, or one month at a time. */
import { useState } from "react";
import ConfirmationEmailNote from "@/components/ConfirmationEmailNote";
import PayPhoneField, { normalizePhone } from "@/components/PayPhoneField";
import { accountReceiptEmail } from "@/lib/api/site";
import { OFF, Was } from "@/components/DeskPromo";
import { DESK_PRICE as PRICE, waLink } from "@/lib/config";
import { useCheckout } from "./checkout";
import { fmtDate, TOOLS } from "./data";
import { pickMessageLang } from "@/lib/hindi-labels";
import { ask, useMark, type Mark, type Pass } from "./desk";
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
export const MarkLine = ({ hi }: { hi: boolean }) => <>{hi ? `रिपोर्ट पर सबसे ऊपर आपका नाम छपता है, और पेजों के पीछे हल्का सा ${BRAND}। चाहें तो एक बार ₹${PRICE.mark} देकर उसे हटा सकते हैं, यह ज़रूरी नहीं है।` : `Your name is printed at the top of the report, and a light ${BRAND} across the pages. You can take it off with one payment of ₹${PRICE.mark}; you do not have to.`}</>;

/** When the bank is asked for how much, the last line being the price from then on. */
function Debits({ list, hi }: { list: Pass["autopay"]["debits"]; hi: boolean }) {
  const [soon] = useState(() => Date.now() / 1000 + 3600);
  const day = (at: number) => (at < soon ? (hi ? "आज" : "Today") : untilText(at, hi));
  return <dl className="wb-debits">{list.map((d, i) => <div key={d.at}>
    <dt>{i < list.length - 1 ? day(d.at) : hi ? `${day(d.at)} से हर महीने` : `${day(d.at)}, then every month`}</dt><dd>₹{d.price}</dd></div>)}</dl>;
}

/** The auto-payment while it is on, and the button that stops it. */
function AutoOn({ pass, hi, onStop }: { pass: Pass; hi: boolean; onStop: (p: Pass) => void }) {
  const say = (h: string, e: string) => (hi ? h : e), { retrying, debits } = pass.autopay;
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  async function stop() {
    setBusy(true); setError("");
    try { onStop((await ask<{ pass: Pass; mark: Mark }>("DELETE", "desk/autopay")).pass); }
    catch (e) { setError(pickMessageLang((e as Error).message, hi)); setBusy(false); }
  }
  return (
    <div className="wb-auto">
      <h1>{retrying ? say("इस महीने का पेमेंट नहीं हो पाया", "This month's payment did not go through") : say("ऑटो-पेमेंट चालू है", "Auto-payment is on")}</h1>
      {retrying ? <p>{say(`तीन दिन तक रोज़ अपने आप फिर कोशिश होगी। अकाउंट में ₹${pass.price} रखें, या यह महीना यहीं से खुद जोड़ लें।`, `It is tried again once a day for three days. Keep ₹${pass.price} in the account, or add this month yourself here.`)}</p>
        : <><p>{say("हर महीना अपने आप जुड़ता है, आपको कुछ नहीं करना।", "Each month is added by itself. There is nothing for you to do.")}</p><Debits list={debits} hi={hi} /></>}
      {sure ? <div className="wb-stop" role="group">
        <p>{say(`बंद कर दें? इसके बाद कोई पैसा नहीं कटेगा।${pass.until && !retrying ? ` डेस्क ${untilText(pass.until, hi)} तक खुली रहेगी।` : ""}`, `Stop it? No more money is taken after this.${pass.until && !retrying ? ` The desk stays open until ${untilText(pass.until, hi)}.` : ""}`)}</p>
        <button type="button" className="wb-del" disabled={busy} onClick={() => void stop()}>{busy ? say("बंद हो रहा है", "Stopping") : say("हाँ, बंद करें", "Yes, stop it")}</button>
        <button type="button" className="wb-link" disabled={busy} onClick={() => setSure(false)}>{say("रहने दें", "Keep it on")}</button>
      </div> : <button type="button" className="wb-get" onClick={() => setSure(true)}>{say("ऑटो-पेमेंट बंद करें", "Stop auto-payment")}</button>}
      {error && <p className="wb-err big" role="alert">{error}</p>}
    </div>
  );
}

export default function Pay({ pass, hi, saved, onPaid, onStop }: { pass: Pass; hi: boolean; saved: number; onPaid: (p: Pass) => void; onStop: (p: Pass) => void }) {
  const say = (h: string, e: string) => (hi ? h : e), mark = useMark(), auto = pass.autopay;
  const [mail, setMail] = useState(""), [byItself, setByItself] = useState(false), [stopped, setStopped] = useState(false);
  const { phone, setPhone, busy, error, pay } = useCheckout({
    kind: "desk-month", hi, what: "ज्योतिष डेस्क, एक महीना", later: say("डेस्क अपने आप खुल जाएगी।", "The desk will open by itself."),
    has: ({ pass: now }) => {
      if (now.paid_months > pass.paid_months) setMail(accountReceiptEmail());
      else if (now.autopay.on === auto.on) return false;
      onPaid(now); return true;
    },
  });
  const start = (itself: boolean) => { setByItself(itself); setStopped(false); void pay(itself); };
  const off = busy || !normalizePhone(phone), opening = say("पेमेंट खुल रहा है", "Opening the payment");

  const running = pass.active && pass.until;
  const next = pass.intro_left ? (pass.paid_months ? say(`इस दाम पर ${pass.intro_left} ${pass.intro_left > 1 ? "महीने" : "महीना"} बाक़ी, फिर ₹${pass.full_price} महीना।`, `${pass.intro_left} month${pass.intro_left > 1 ? "s" : ""} left at this price, then ₹${pass.full_price} a month.`) : say(`पहले ${pass.intro_left} महीने इसी दाम पर, फिर ₹${pass.full_price} महीना।`, `This price for the first ${pass.intro_left} months, then ₹${pass.full_price} a month.`)) : say("एक महीने का दाम।", "The price of one month.");
  return (
    <section className="wb-pay">
      {auto.on ? <AutoOn {...{ pass, hi }} onStop={(p) => { setStopped(true); onStop(p); }} /> : <div className="wb-paywords">
        {stopped && <p className="wb-ending" role="status">{say("ऑटो-पेमेंट बंद हो गया है। अब अपने आप कोई पैसा नहीं कटेगा।", "Auto-payment is off. Nothing more is taken automatically.")}</p>}
        <h1>{running ? say("अगला महीना जोड़ें", "Add the next month") : pass.paid_months ? say("डेस्क फिर से खोलें", "Open the desk again") : say("डेस्क शुरू करें", "Start your desk")}</h1>
        <p>{running ? say(`आपकी डेस्क ${untilText(pass.until!, hi)} तक खुली है। अभी जोड़ा महीना उसके बाद से गिना जाएगा।`, `Your desk is open until ${untilText(pass.until!, hi)}. A month added now counts from there.`)
          : pass.until ? say(`आपका महीना ${untilText(pass.until, hi)} को पूरा हो गया।`, `Your month ended on ${untilText(pass.until, hi)}.`) : say(`सभी ${TOOLS.length} टूल और आपके नाम से PDF रिपोर्ट, एक ही दाम में।`, `All ${TOOLS.length} tools and PDF reports under your own name, at one price.`)}</p>
        <ul>
          <li>{auto.offered ? say("पेमेंट के दो तरीके हैं: हर महीने अपने आप, या एक-एक महीना खुद। जो ठीक लगे वह चुनें।", "There are two ways to pay: automatically every month, or one month at a time. Take the one that suits you.")
            : say("अपने आप कोई पैसा नहीं कटता। हर महीना आप खुद जोड़ते हैं।", "Nothing is charged automatically. You add every month yourself.")}</li>
          <li>{say("पेमेंट होते ही डेस्क उसी समय खुल जाती है।", "The desk opens the moment you have paid.")}</li>
          <li>{say("महीना पूरा होने पर भी सेव की हुई कुंडलियाँ रहती हैं। उन्हें कभी भी देखें, डाउनलोड करें या हटाएँ।", "Your saved charts stay after the month ends. See, download or delete them at any time.")}{saved > 0 && !running && say(` अभी ${saved} सेव हैं, ऊपर कुंडली के नाम पर दबाएँ।`, ` ${saved} saved now: press the chart's name above.`)}</li>
          {!mark?.open && <li><MarkLine hi={hi} /></li>}
          <li>{say("पेमेंट वापस नहीं होता।", "Payments are not refunded.")}</li>
        </ul>
      </div>}
      {(!auto.on || auto.retrying) && <div className="tu-paywall">
        {pass.price < pass.full_price && <Offer hi={hi} />}
        <div className="tu-paywall-price">{pass.price < pass.full_price ? <Was full={pass.full_price} now={pass.price} hi={hi} /> : `₹${pass.price}`}</div>
        <div className="tu-paywall-sub">{next}</div>
        <PayPhoneField isHi={hi} value={phone} onChange={setPhone} idPrefix="desk" />
        {auto.offered && <div className="wb-way">
          <h2>{say("हर महीने अपने आप", "Automatically every month")}</h2>
          <Debits list={auto.debits} hi={hi} />
          <button type="button" className="btn btn-primary" onClick={() => start(true)} disabled={off}>{busy && byItself ? opening : say("ऑटो-पेमेंट चालू करें", "Start auto-payment")}</button>
          <p>{running && auto.debits[0].at >= pass.until! ? say("आज बैंक सिर्फ़ जाँच के लिए ₹5 ले सकता है, जो अपने आप लौट आते हैं। ", "Today the bank may take ₹5 as a check only; it comes back by itself. ") : ""}{say("कभी भी बंद करें, यहीं एक बटन से।", "Stop any time, with one button right here.")}</p>
        </div>}
        <div className={auto.offered ? "wb-way" : ""}>
          {auto.offered && <h2>{say("सिर्फ़ एक महीना", "Just one month")}</h2>}
          <button type="button" className={`btn ${auto.offered ? "btn-outline-gold" : "btn-primary"}`} onClick={() => start(false)} disabled={off}>
            {busy && !byItself ? opening : say(`₹${pass.price} देकर एक महीना जोड़ें`, `Pay ₹${pass.price} for one month`)}
          </button>
          {auto.offered && <p>{say("अपने आप कुछ नहीं कटेगा। अगला महीना चाहें तो खुद जोड़ें।", "Nothing is taken by itself. Add the next month yourself if you want it.")}</p>}
        </div>
        {error && <p className="wb-payerr" role="alert">{error} <a href={waLink("नमस्ते, ज्योतिष डेस्क के पेमेंट में मदद चाहिए।")} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>}
      </div>}
      <ConfirmationEmailNote email={mail} isHi={hi} />
    </section>
  );
}
