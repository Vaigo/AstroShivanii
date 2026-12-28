"use client";
/** The mark across the pages: ours, until the astrologer pays once to take it off; then their own words, or nothing.
 *  Before paying, the pages on the screen show how it would look; what is printed keeps our mark. */
import { useState } from "react";
import ConfirmationEmailNote from "@/components/ConfirmationEmailNote";
import PayPhoneField, { normalizePhone } from "@/components/PayPhoneField";
import { accountReceiptEmail } from "@/lib/api/site";
import { waLink } from "@/lib/config";
import { useCheckout } from "./checkout";
import { ask, useAutosave, type Mark } from "./desk";
import { BRAND } from "./download";
import { Saved, Switch } from "./ui";

interface Props { hi: boolean; mark: Mark; setMark: (m: Mark) => void; /** the name printed at the top of the pages */ name: string; text: string; setText: (t: string) => void; trying: boolean; setTrying: (on: boolean) => void }
export default function MarkBox({ hi, mark, setMark, name, text, setText, trying, setTrying }: Props) {
  const say = (h: string, e: string) => (hi ? h : e);
  const [paying, setPaying] = useState(false), [mail, setMail] = useState("");
  const save = useAutosave<string>((t) => ask("PUT", "mark", { text: t }));
  const write = (t: string) => { setText(t); if (mark.open) { setMark({ ...mark, text: t }); save.push(t); } };
  /** Paid: what was tried on the screen is what the files carry from now on. */
  const bought = (m: Mark) => { setPaying(false); setMail(accountReceiptEmail()); setMark({ ...m, text }); if (text !== m.text) { save.push(text); save.flush(); } };
  const own = (
    <label className="form-group"><span className="form-label">{mark.open ? say("वॉटरमार्क में क्या लिखा हो (खाली छोड़ेंगे तो कुछ नहीं छपेगा)", "What the mark says (leave it empty and nothing is printed)") : say("उसकी जगह आपका नाम (खाली छोड़ेंगे तो कुछ नहीं छपेगा)", "Your name in its place (leave it empty and nothing is printed)")}</span>
      <input className="form-input" value={text} maxLength={60} onChange={(e) => write(e.target.value)} onBlur={save.flush} /></label>
  );
  const mine = name.trim(), fill = mine && text !== mine && <button type="button" className="wb-link" onClick={() => write(mine)}>{say("ऊपर वाला नाम लगाएँ", "Use the name above")}</button>;
  return (
    <div className="wb-card wb-pad wb-setup wb-markbox">
      <h2>{say("पेजों के पीछे का वॉटरमार्क", "The mark across the pages")}</h2>
      {mark.open ? <>
        <p>{say("वॉटरमार्क अब आप तय करते हैं। यहाँ जो लिखेंगे वही पेजों, कुंडली की इमेज और एक्सेल फ़ाइलों पर आएगा।", "The mark is yours to choose now. What you write here goes on the pages, the chart pictures and the Excel files.")}</p>
        {own}<p className="wb-markacts">{fill}<Saved state={save.state} hi={hi} retry={save.flush} /></p>
        <ConfirmationEmailNote email={mail} isHi={hi} />
      </> : <>
        <p>{say(`अभी हर पेज, इमेज और एक्सेल फ़ाइल पर हल्का सा ${BRAND} लिखा रहता है। एक बार ₹${mark.price} देकर उसे तीनों से हटा सकते हैं।`, `Every page, picture and Excel file now carries a light ${BRAND}. One payment of ₹${mark.price} takes it off all three.`)}</p>
        <div className="wb-markacts"><Switch value={trying ? "try" : "ours"} set={(v) => setTrying(v === "try")} label={say("पेज कैसे देखें", "How to see the pages")} options={[["ours", say("अभी जैसा", "As now")], ["try", say("वॉटरमार्क हटाकर देखें", "See it without the mark")]]} />
          {!paying && <button type="button" className="wb-new" onClick={() => { setTrying(true); setPaying(true); }}>{say(`₹${mark.price} में वॉटरमार्क हटाएँ`, `Take it off for ₹${mark.price}`)}</button>}</div>
        {trying && <>{own}<p className="wb-markacts">{fill}<span>{say(`नीचे के पेजों में देख लें। पेमेंट से पहले PDF भेजेंगे या प्रिंट करेंगे तो ${BRAND} का वॉटरमार्क रहेगा।`, `See the pages below. Sent or printed before you pay, they keep the ${BRAND} mark.`)}</span></p></>}
        {paying && <MarkPay {...{ hi, mark, bought }} />}
      </>}
    </div>
  );
}

/** Mounted only when the astrologer wants to pay: the payment window's script loads with it. */
function MarkPay({ hi, mark, bought }: { hi: boolean; mark: Mark; bought: (m: Mark) => void }) {
  const say = (h: string, e: string) => (hi ? h : e);
  const { phone, setPhone, busy, error, pay } = useCheckout({
    kind: "desk-mark", hi, what: "ज्योतिष डेस्क, बिना वॉटरमार्क की फ़ाइलें", later: say("वॉटरमार्क अपने आप हट जाएगा।", "The mark will be gone by itself."),
    has: (now) => { if (now.mark.open) bought(now.mark); return now.mark.open; },
  });
  return (
    <div className="wb-markpay">
      <ul>
        <li>{say("यह एक ही बार का पेमेंट है। जब तक डेस्क चलती है, यह इस अकाउंट के साथ रहेगा।", "You pay once. It stays with this account for as long as the desk runs.")}</li>
        <li>{say("डेस्क का महीना इससे अलग है। महीना रुक जाए और बाद में लौटें, तब भी दोबारा नहीं देना होगा।", "The desk's month is separate. If you stop and come back later, you do not pay for this again.")}</li>
        <li>{say("पेमेंट वापस नहीं होता, इसलिए पहले नीचे के पेजों में देख लें।", "Payments are not refunded, so look at the pages below first.")}</li>
      </ul>
      <div className="tu-paywall">
        <div className="tu-paywall-price">₹{mark.price}</div>
        <div className="tu-paywall-sub">{say("एक बार", "Once")}</div>
        <PayPhoneField isHi={hi} value={phone} onChange={setPhone} idPrefix="mark" />
        <button type="button" className="btn btn-primary" onClick={() => void pay()} disabled={busy || !normalizePhone(phone)}>{busy ? say("पेमेंट खुल रहा है", "Opening the payment") : say(`₹${mark.price} दें`, `Pay ₹${mark.price}`)}</button>
        {error && <p className="wb-payerr" role="alert">{error} <a href={waLink("नमस्ते, ज्योतिष डेस्क के पेमेंट में मदद चाहिए।")} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>}
      </div>
    </div>
  );
}
