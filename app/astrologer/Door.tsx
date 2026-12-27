"use client";
/** The way in: what the desk is and the login for a visitor, the desk itself for an account. */
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import LoginForm from "@/components/LoginForm";
import PatrikaFrame from "@/components/PatrikaFrame";
import { clearSession, getSiteToken, type SiteApiError, type SiteUser } from "@/lib/api/site";
import { waLink } from "@/lib/config";
import { pickMessageLang } from "@/lib/hindi-labels";
import { useI18n } from "@/lib/i18n";
import Chart from "./Chart";
import { TOOLS } from "./data";
import { AGAIN, ask, forget, settle, SIGNED_OUT, type DeskStart } from "./desk";
import { MarkLine, PriceLine } from "./Pay";
import Workbench from "./Workbench";

/** Mahatma Gandhi's chart (2 October 1869, 07:12, Porbandar), as the desk itself draws it. */
const SAMPLE = {
  lagna: 6,
  signs: { Sun: 5, Moon: 3, Mars: 6, Mercury: 6, Jupiter: 0, Venus: 6, Saturn: 7, Rahu: 3, Ketu: 9 },
  degrees: { Lagna: 4.62, Sun: 16.89, Moon: 27.94, Mars: 26.37, Mercury: 11.74, Jupiter: 28.14, Venus: 24.4, Saturn: 20.33, Rahu: 13.66, Ketu: 13.66 },
  retro: { Sun: false, Moon: false, Mars: false, Mercury: false, Jupiter: true, Venus: false, Saturn: false, Rahu: true, Ketu: true },
};

export default function Door() {
  const { lang } = useI18n();
  const hi = lang === "hi";
  const [start, setStart] = useState<DeskStart | null>(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [soon, setSoon] = useState(false);   // the desk is not open to everybody yet

  useEffect(() => { ask<{ open_to_all: boolean }>("GET", "door").then((d) => setSoon(!d.open_to_all)).catch(() => {}); }, []);
  const open = useCallback(async () => {
    setOpening(true); setError("");
    try {
      const d = await ask<DeskStart>("GET", "desk");
      // what was paid while the page was closed is found now
      if (!d.pass.active || d.mark.waiting) Object.assign(d, await ask<Pick<DeskStart, "pass" | "mark">>("GET", "desk/pass"));
      setStart(d);
    } catch (e) {
      const { code, message } = e as SiteApiError;
      if (code === "LOGIN_REQUIRED" || code === "USER_NOT_FOUND") clearSession(); else setError(message);
    }
    setExpired(false); setOpening(false);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the login lives in the browser, so it is read after hydration
  useEffect(() => { if (getSiteToken()) void open(); }, [open]);
  useEffect(() => {
    const out = () => setExpired(true);
    // another tab logged in or out: this tab must not go on showing the old account's clients
    const other = (e: StorageEvent) => { if (e.key === "as-site-token" || e.key === null) window.location.reload(); };
    window.addEventListener(SIGNED_OUT, out); window.addEventListener("storage", other);
    return () => { window.removeEventListener(SIGNED_OUT, out); window.removeEventListener("storage", other); };
  }, []);

  const leave = async () => { await settle(); clearSession(); forget(); setStart(null); setExpired(false); };
  const back = (user: SiteUser) => {
    if (user.email !== start?.user.email) { window.location.reload(); return; }
    setExpired(false); window.dispatchEvent(new Event(AGAIN)); // what failed meanwhile is asked and saved again
  };

  if (start) return (
    <>
      <Workbench start={start} leave={() => void leave()} />
      {expired && <div className="wb-again" role="dialog" aria-modal="true" aria-label={hi ? "फिर से लॉगिन" : "Log in again"}>
        <PatrikaFrame><p className="wb-ended">{hi ? "लॉगिन का समय ख़त्म हो गया है। फिर से लॉगिन करें, आपका काम यहीं रहेगा।" : "Your login has ended. Log in again; your work stays here."}</p><LoginForm onDone={back} /></PatrikaFrame>
      </div>}
    </>
  );
  return (
    <section className="section wb-door" lang={lang}>
      <div className="container">
        <header>
          <h1 className={hi ? "devanagari" : undefined}>{hi ? "ज्योतिष डेस्क" : "Jyotish Desk"}</h1>
          <p>{hi ? "ज्योतिषियों के लिए। कुंडली बनाने से लेकर आपके नाम से छपी रिपोर्ट तक, सारा काम एक जगह, फ़ोन और कंप्यूटर दोनों पर।" : "For astrologers. From casting the chart to a report printed under your own name, all the work in one place, on a phone or a computer."}</p>
        </header>
        <div className="wb-doorway">
          <PatrikaFrame>
            <PriceLine hi={hi} />
            {soon && <p className="wb-soon">{hi ? "शिवानी जी अभी डेस्क को परख रही हैं। जल्द ही यह सबके लिए खुलेगी। " : "Shivanii is trying out the desk now. It opens to everyone soon. "}<a href={waLink("नमस्ते, ज्योतिष डेस्क खुलने पर मुझे बताएँ।")} target="_blank" rel="noopener noreferrer">{hi ? "खुलने पर WhatsApp पर ख़बर पाएँ" : "Get a WhatsApp message when it opens"}</a></p>}
            {error ? <><p className="form-error" role="alert">{pickMessageLang(error, hi)}</p>
              <p className="wb-dooracts"><button type="button" className="btn btn-secondary btn-sm" onClick={() => void open()}>{hi ? "फिर कोशिश करें" : "Try again"}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => { clearSession(); setError(""); }}>{hi ? "लॉगआउट" : "Log out"}</button></p></>
              : opening ? <p className="wb-opening">{hi ? "डेस्क खुल रही है" : "Opening the desk"}</p>
              : <LoginForm onDone={() => void open()} />}
            <p className="form-hint"><MarkLine hi={hi} /></p>
            <p className="form-hint">{hi ? "astroshivanii.com का खाता है तो उसी से लॉगिन करें। आपके क्लाइंट की कुंडलियाँ सिर्फ़ आपके खाते में दिखती हैं और आप उन्हें कभी भी हटा सकते हैं। " : "An astroshivanii.com account works here too. Your clients' charts are shown only in your account, and you can delete them at any time. "}<Link href="/privacy/">{hi ? "प्राइवेसी पॉलिसी" : "Privacy policy"}</Link></p>
          </PatrikaFrame>
          <figure><Chart lagna={SAMPLE.lagna} signs={SAMPLE.signs} degrees={SAMPLE.degrees} retro={SAMPLE.retro} style="north" hi={hi} frame showDrishti label={hi ? "महात्मा गांधी की लग्न कुंडली" : "Mahatma Gandhi's birth chart"} />
            <figcaption>{hi ? "महात्मा गांधी, 2 अक्टूबर 1869, 07:12, पोरबंदर" : "Mahatma Gandhi, 2 October 1869, 07:12, Porbandar"}</figcaption></figure>
        </div>
        <dl>{TOOLS.map((t) => <div key={t.id}><dt>{hi ? t.hi : t.en}</dt><dd>{hi ? t.whatHi : t.whatEn}</dd></div>)}</dl>
      </div>
    </section>
  );
}
