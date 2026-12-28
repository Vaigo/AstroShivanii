"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { canHand, handOver, save } from "@/lib/files";
import { useI18n } from "@/lib/i18n";

interface DownloadReportButtonProps {
  /** The PDF's file name, without ".pdf". */
  filename: string;
}

const TYPE = { type: "application/pdf" }, never = () => () => {};
const canSend = () => canHand(new File(["x"], "x.pdf", TYPE));
/** The letters of a result without its numbers: a clock on it (Panchang) goes on while the PDF is being made. */
const letters = (s: string) => s.replace(/[\d०-९]/g, "");

/** The PDF of a free tool's result: made in the browser (lib/pdf.ts), saved, or on a phone sent straight to WhatsApp. Where a browser
 *  cannot make it, the print window opens instead, as it did before.
 *
 *  Usage: put this at the top of a result container that has the `print-area` class. The letterhead below prints in this
 *  component's DOM position, so placing it first puts the branding at the top of the PDF. */
export default function DownloadReportButton({ filename }: DownloadReportButtonProps) {
  const { lang } = useI18n(), isHi = lang === "hi";
  const here = useRef<HTMLDivElement>(null), made = useRef<{ of: string; at: number; file: File } | null>(null);
  const phone = useSyncExternalStore(never, canSend, () => false);
  const [busy, setBusy] = useState<string | null>(null);
  const [told, setTold] = useState<"" | "press" | "saved" | "attach">("");

  const making = (done = 0, of = 0) => setBusy(of > 1 ? (isHi ? `पेज ${Math.min(done + 1, of)} / ${of} बन रहा है` : `Making page ${Math.min(done + 1, of)} of ${of}`) : isHi ? "PDF बन रही है…" : "Making the PDF…");

  function print() {
    const prevTitle = document.title;
    document.title = filename; // default PDF filename in the save dialog
    document.body.classList.add("print-report");
    const cleanup = () => {
      document.title = prevTitle;
      document.body.classList.remove("print-report");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    // afterprint is unreliable in some browsers (older Safari) — belt & braces
    setTimeout(cleanup, 3000);
  }

  async function take(send: boolean) {
    const area = here.current!.closest<HTMLElement>(".print-area")!;
    const of = [...area.children].filter((x) => x !== here.current).map((x) => x.textContent).join("|"), last = made.current;
    let file = last && (last.of === of || (Date.now() - last.at < 90_000 && letters(last.of) === letters(of))) ? last.file : null;
    setTold(""); making();
    try {
      if (!file) {
        const { makeReport } = await import("@/lib/pdf");
        file = new File([await makeReport(area, filename, making)], `${filename}.pdf`, TYPE);
        made.current = { of, at: Date.now(), file };
      }
      const went = send ? await handOver(file) : "no";
      if (went === "no" || (went === "press" && told === "press")) { save(file.name, file); setTold(send ? "attach" : "saved"); } else setTold(went === "press" ? "press" : "");
    } catch { print(); }
    setBusy(null);
  }

  return (
    <>
      {/* only on paper: the letterhead, at the top of the PDF */}
      <div className="print-brand" aria-hidden="true">
        <div className="print-brand-name">Astrologer Shivanii</div>
        <div className="print-brand-sub">
          astroshivanii.com · {new Date().toLocaleDateString(isHi ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" })}
        </div>
      </div>
      <div className="take-pdf no-print" ref={here}>
        {busy ? <button type="button" className="btn btn-ghost btn-sm" disabled>{busy}</button> : (
          <>
            {phone && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void take(true)}>{isHi ? "WhatsApp पर भेजें" : "Send on WhatsApp"}</button>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void take(false)}>⤓ {isHi ? "PDF डाउनलोड करें" : "Download PDF"}</button>
          </>
        )}
        <p role="status" hidden={!told}>
          {told === "press" && (isHi ? "PDF तैयार है। ‘WhatsApp पर भेजें’ एक बार और दबाएँ।" : "The PDF is ready. Press ‘Send on WhatsApp’ once more.")}
          {told === "saved" && (isHi ? "PDF सेव हो गई।" : "The PDF is saved.")}
          {told === "attach" && (isHi ? "PDF सेव हो गई। WhatsApp में चैट खोलकर इसे जोड़ दें।" : "The PDF is saved. Open your chat in WhatsApp and attach it.")}
          {told && told !== "press" && /Instagram|FBAN|FBAV|; wv\)/.test(navigator.userAgent) && (isHi ? " फ़ाइल न मिले तो यह पेज Chrome में खोलकर दोबारा दबाएँ।" : " If you cannot find the file, open this page in Chrome and press again.")}
        </p>
      </div>
    </>
  );
}
