"use client";
/** The way in: the page about the desk (Promo.tsx) with the login for a visitor, the desk itself for an account. */
import { useCallback, useEffect, useState } from "react";
import LoginForm from "@/components/LoginForm";
import PatrikaFrame from "@/components/PatrikaFrame";
import { clearSession, getSiteToken, type SiteApiError, type SiteUser } from "@/lib/api/site";
import { pickMessageLang } from "@/lib/hindi-labels";
import { useI18n } from "@/lib/i18n";
import { AGAIN, ask, forget, settle, SIGNED_OUT, type DeskStart } from "./desk";
import Promo from "./Promo";
import Workbench from "./Workbench";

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
  // an account waits here for its desk, not on the page that sells it
  if (opening) return <p className="wb-opening" role="status" lang={lang}>{hi ? "डेस्क खुल रही है" : "Opening the desk"}</p>;
  return (
    <Promo {...{ hi, soon }} top={error && <><p role="alert">{pickMessageLang(error, hi)}</p>
      <p className="wb-dooracts"><button type="button" className="btn btn-primary btn-sm" onClick={() => void open()}>{hi ? "फिर कोशिश करें" : "Try again"}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => { clearSession(); setError(""); }}>{hi ? "लॉगआउट" : "Log out"}</button></p></>}>
      <LoginForm onDone={() => void open()} />
    </Promo>
  );
}
