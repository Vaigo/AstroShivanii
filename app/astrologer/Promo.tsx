"use client";
/* eslint-disable @next/next/no-img-element -- a static site: the pictures are already made in the size they are shown */
/** The page a visitor sees: what the desk is, what a client's question opens on it, every tool, the price and the login.
 *  Its words are in pitch.ts, its look in door.css, and its pictures in public/desk/ are the desk itself. */
import Link from "next/link";
import { useState } from "react";
import { Was } from "@/components/DeskPromo";
import Icon from "@/components/Icon";
import PatrikaFrame from "@/components/PatrikaFrame";
import ToolFaq from "@/components/ToolFaq";
import { DESK_PRICE as PRICE, waLink } from "@/lib/config";
import { TOOL_GROUPS, TOOLS, type Two } from "./data";
import DeskIcon from "./DeskIcon";
import { MarkLine, PriceLine } from "./Pay";
import { ASKED, DESK_FAQ, EASE, FACTS } from "./pitch";

const TELL = waLink("नमस्ते, ज्योतिष डेस्क खुलने पर मुझे बताएँ।");

/** Down to the price (#start) or the login (#login), without a step for Back: once somebody has logged in, Back belongs to the desk. */
function glide(e: React.MouseEvent<HTMLAnchorElement>) {
  const at = document.getElementById(e.currentTarget.hash.slice(1));
  if (!at) return;
  e.preventDefault(); at.focus({ preventScroll: true });
  at.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** The one gold button. While the desk is not open to everybody (`soon`) it asks for a message instead of the payment. */
const Start = ({ hi, soon }: { hi: boolean; soon: boolean }) => soon
  ? <a className="btn btn-primary btn-lg" href={TELL} target="_blank" rel="noopener noreferrer">{hi ? "खुलने पर WhatsApp पर मैसेज पाएँ" : "Tell me on WhatsApp when it opens"}</a>
  : <a className="btn btn-primary btn-lg" href="#start" onClick={glide}>{hi ? `₹${PRICE.intro} में शुरू करें` : `Start for ₹${PRICE.intro}`}</a>;

/** `top`: what an account must read first, above everything. `children`: the login. */
export default function Promo({ hi, soon, top, children }: { hi: boolean; soon: boolean; top?: React.ReactNode; children: React.ReactNode }) {
  const say = (t: Two) => (hi ? t.hi : t.en), dev = hi ? " devanagari" : "", pic = (name: string) => `/desk/${hi ? "hi" : "en"}-${name}.webp`;
  return (
    <div className="dk" lang={hi ? "hi" : "en"}>
      {top && <div className="dk-top"><div className="container">{top}</div></div>}
      <header className="dk-hero">
        <div className="container">
          <div className="dk-words">
            <p className="dk-for">{hi ? "ज्योतिषियों के लिए" : "For astrologers"}</p>
            <h1 className={dev}>{hi ? "ज्योतिष डेस्क" : "Jyotish Desk"}</h1>
            <p className="dk-lead">{hi ? "क्लाइंट सामने बैठा हो, तब जो कुछ देखना पड़ता है, सब एक जगह। जन्म की जानकारी डालें, सीधे सवाल पर जाएँ, और अपने नाम की रिपोर्ट भेज दें।" : "Everything you look up while a client sits before you, in one place. Enter the birth, go straight to the question, and send a report under your own name."}</p>
            <ul className="dk-facts">{FACTS.map((f) => <li key={f.en}>{say(f)}</li>)}</ul>
            <p className="dk-cost"><Was full={PRICE.full} now={PRICE.intro} hi={hi} /> <span>{hi ? `महीना, पहले ${PRICE.months} महीने` : `a month for the first ${PRICE.months} months`}</span> <span>{hi ? `उसके बाद ₹${PRICE.full} महीना` : `Then ₹${PRICE.full} a month`}</span></p>
            <div className="dk-acts"><Start {...{ hi, soon }} /><a className="dk-text" href="#login" onClick={glide}>{hi ? "अकाउंट है? लॉगिन करें" : "Have an account? Log in"}</a></div>
          </div>
          <div className="dk-show">
            <img className="dk-wide" src={pic("wide")} width={1440} height={900} alt={hi ? "कंप्यूटर पर ज्योतिष डेस्क: लग्न कुंडली, नवांश, दशा और आज का गोचर" : "The desk on a computer: birth chart, navamsha, dasha and today's transits"} fetchPriority="high" />
            <img className="dk-phone" src={pic("main")} width={560} height={1120} alt={hi ? "फ़ोन पर ज्योतिष डेस्क" : "The desk on a phone"} />
          </div>
        </div>
      </header>

      <section className="dk-part">
        <div className="container">
          <h2 className={dev}>{hi ? "क्लाइंट जो पूछे, उसका पेज तैयार" : "Whatever the client asks, its page is ready"}</h2>
          <p className="dk-sub">{hi ? "ये सब डेस्क के असली पेज हैं, एक सैंपल कुंडली से।" : "These are real pages of the desk, from an example chart."}</p>
          <div className="dk-asked" tabIndex={0} role="group" aria-label={hi ? "क्लाइंट के सवाल" : "What clients ask"}>{ASKED.map((x) => (
            <article key={x.pic}>
              <div className="dk-shot"><img src={pic(x.pic)} width={560} height={757} alt={say(x.alt)} loading="lazy" decoding="async" /></div>
              <h3 className={dev}>{say(x.q)}</h3><p>{say(x.a)}</p>
            </article>))}</div>
        </div>
      </section>

      <section className="dk-part dk-all">
        <div className="container">
          <h2 className={dev}>{hi ? `सारे ${TOOLS.length} टूल` : `All ${TOOLS.length} tools`}</h2>
          <p className="dk-sub">{hi ? "एक ही दाम में सब कुछ। कोई टूल अलग से नहीं बिकता।" : "One price for everything. No tool is sold separately."}</p>
          {TOOL_GROUPS.map((g) => <Group key={g.en} {...{ g, hi }} />)}
        </div>
      </section>

      <section className="dk-part">
        <div className="container">
          <h2 className={dev}>{hi ? "सीखने में आसान, हिसाब में पक्का" : "Easy to learn, careful with the numbers"}</h2>
          <dl className="dk-ease">{EASE.map((x) => <div key={x.b.en}><dt>{say(x.b)}</dt><dd>{say(x.t)}</dd></div>)}</dl>
        </div>
      </section>

      <section className="dk-part dk-start" id="start" tabIndex={-1}>
        <div className="container">
          <div>
            <h2 className={dev}>{hi ? "दाम" : "The price"}</h2>
            <PriceLine hi={hi} />
            <ul>{[
              [`सारे ${TOOLS.length} टूल, हिंदी और English में`, `All ${TOOLS.length} tools, in Hindi and English`], ["1,000 तक कुंडलियाँ सेव, नोट के साथ", "Up to 1,000 saved charts, with notes"],
              ["अपने नाम की PDF रिपोर्ट", "PDF reports under your own name"], ["WhatsApp स्टेटस के लिए रोज़ के पंचांग की इमेज, आपके नाम के साथ", "The day's panchang as a picture for your WhatsApp status, under your name"], ["एक ही अकाउंट, फ़ोन और कंप्यूटर दोनों पर", "One account, on phone and computer"], ["एक-एक महीना लें, जब चाहें रुक जाएँ", "Take it month by month, stop when you like"],
            ].map(([h, e]) => <li key={e}>{hi ? h : e}</li>)}</ul>
            <p className="form-hint"><MarkLine hi={hi} /></p>
          </div>
          <div id="login" tabIndex={-1}><PatrikaFrame>
            {soon && <p className="wb-soon">{hi ? "शिवानी जी अभी डेस्क चेक कर रही हैं। जल्द ही यह सबके लिए खुलेगी। " : "Shivanii is trying out the desk now. It opens to everyone soon. "}<a href={TELL} target="_blank" rel="noopener noreferrer">{hi ? "खुलने पर WhatsApp पर मैसेज पाएँ" : "Get a WhatsApp message when it opens"}</a></p>}
            {children}
            <p className="form-hint">{hi ? "astroshivanii.com का अकाउंट है तो उसी से लॉगिन करें। नया अकाउंट फ्री बनता है, पेमेंट बाद में डेस्क के अंदर होता है। " : "An astroshivanii.com account works here too. A new account is free; you pay later, inside the desk. "}<Link href="/privacy/">{hi ? "प्राइवेसी पॉलिसी" : "Privacy policy"}</Link></p>
          </PatrikaFrame></div>
        </div>
      </section>

      <section className="dk-part dk-faq">
        <div className="container"><ToolFaq faqs={DESK_FAQ} /><p className="dk-acts"><Start {...{ hi, soon }} /></p></div>
      </section>
    </div>
  );
}

/** One group of tools. A phone shows the names first and the words of each tool at a press; a wide screen shows all. */
function Group({ g, hi }: { g: (typeof TOOL_GROUPS)[number]; hi: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`dk-group${open ? " open" : ""}`}>
      <h3 className={hi ? "devanagari" : undefined}><Icon name={g.icon} size={20} strokeWidth={1.8} />{hi ? g.hi : g.en}<small>{hi ? g.whyHi : g.whyEn}</small></h3>
      <dl>{g.tools.map((t) => <div key={t.id}><dt><i><DeskIcon name={t.id} size={22} /></i>{hi ? t.hi : t.en}</dt><dd>{hi ? t.whatHi : t.whatEn}</dd></div>)}</dl>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? (hi ? "सिर्फ़ नाम दिखाएँ" : "Show the names only") : hi ? "हर टूल क्या करता है, पढ़ें" : "Read what each tool does"}</button>
    </div>
  );
}
