"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import BirthForm from "@/components/BirthForm";
import KundliChart from "@/components/KundliChart";
import { fetchKundli } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import type { BirthRequest, KundliFullResult } from "@/lib/api/types";
import { canHand, handOver, save } from "@/lib/files";
import { PLANET_HI, pickMessageLang } from "@/lib/hindi-labels";
import { useI18n } from "@/lib/i18n";
import { changeMinute, clockWords, DAY_ENDS, minutesToChange, sunSign } from "@/lib/moon-sign";
import { drawRashiCard, type RashiCard } from "@/lib/rashi-card";
import { useBackStep } from "@/lib/useBackStep";
import { useArrival, useKept } from "@/lib/useKept";
import css from "./finder.module.css";

/** What the finder needs of each book: the page hands it over, so the twelve books' texts stay out of the browser bundle. */
export interface FinderSign { slug: string; nameHi: string; name: string; shani: string; shaniEn: string }
/** `last` only without a birth time: `first` is then the day's first minute and `last` its last. */
interface Found { birth: BirthRequest; first: KundliFullResult; last?: KundliFullResult }

const NINE = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
/** Lords of the signs, Aries to Pisces. */
const LORDS = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
/** A birth this near to the Moon's change of sign (minutes) is told to check its time: many know theirs only to the half hour. */
const NEAR = 45;
const never = () => () => {};
const JPEG = { type: "image/jpeg" };
const canSend = () => canHand(new File(["x"], "x.jpg", JPEG));

/** "What is my Moon sign?" at the top of /rashifal-2027/: the books are one per Moon sign and are not refunded, and most people
 *  know only the sign of their date. Works without the birth time too (lib/moon-sign.ts) and says so when the day has two signs. */
export default function RashiFinder({ signs, price }: { signs: FinderSign[]; price: number }) {
  const { t, lang } = useI18n(), isHi = lang === "hi";
  const say = (hi: string, en: string) => (isHi ? hi : en);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [found, setFound] = useKept<Found | null>("found", null);
  const box = useRef<HTMLDivElement>(null), form = useRef<HTMLDivElement>(null);
  useArrival(box, found);
  useBackStep(!!found, "rashiFound", () => { setFound(null); form.current?.scrollIntoView({ block: "start" }); });

  async function find(birth: BirthRequest) {
    setLoading(true); setError("");
    try {
      if (birth.tob) setFound({ birth, first: await fetchKundli(birth) });
      else {
        const [first, last] = await Promise.all(DAY_ENDS.map((tob) => fetchKundli({ ...birth, tob })));
        setFound({ birth, first, last });
      }
    } catch (e) {
      setFound(null);
      setError(e instanceof ApiError ? e.message : t("form.error"));
    } finally { setLoading(false); }
  }

  const two = found?.last && found.last.planets.Moon.sign_index !== found.first.planets.Moon.sign_index;
  return (
    <div className={css.finder} id="meri-rashi" ref={form}>
      <div className={css.ask}>
        <div>
          <h2>{say("अपनी राशि नहीं पता? यहाँ जानिए", "Not sure of your Moon sign? Find it here")}</h2>
          <p>{say("राशिफल चंद्र राशि से पढ़ा जाता है। जन्म की तारीख वाली राशि अक्सर दूसरी होती है।",
            "A rashifal is read by the Moon sign. The sign of your birth date is often a different one.")}</p>
          <ul>
            <li>{say("चंद्र राशि और नक्षत्र", "Your Moon sign and nakshatra")}</li>
            <li>{say("आपकी कुंडली का चार्ट", "The chart of your birth")}</li>
            <li>{say("आपके नाम का राशि कार्ड, सेव करने के लिए", "A card with your name, to save and share")}</li>
          </ul>
          <p className={css.known}><a href="#rashiyan">{say("राशि पता है? सीधे चुनिए ↓", "You know it? Choose your sign ↓")}</a></p>
        </div>
        <div className={css.form}>
          <BirthForm keep="birth" onSubmit={find} loading={loading} action={say("मेरी राशि बताइए", "Show my Moon sign")}
            timeHint={say("नहीं पता? खाली छोड़ दीजिए", "Not known? Leave it empty")} />
          <p className={css.free}>{say("बिल्कुल फ्री। लॉगिन या फोन नंबर नहीं चाहिए।", "Free. No login, no phone number.")}</p>
          {error && <p className="form-error" role="alert" style={{ marginTop: "1rem" }}>{pickMessageLang(error, isHi)}</p>}
        </div>
      </div>
      <div ref={box} className={css.box} aria-live="polite">
        {found && !loading && (two
          ? <TwoSigns found={found} signs={signs} isHi={isHi} />
          : <OneSign key={`${found.birth.dob} ${found.birth.tob} ${found.birth.lat}`} found={found} signs={signs} price={price} isHi={isHi} />)}
      </div>
    </div>
  );
}

/** The birth time is missing and the Moon changed its sign that day: both signs with the minute between them, never a guess. */
function TwoSigns({ found: { first, last }, signs, isHi }: { found: Found; signs: FinderSign[]; isHi: boolean }) {
  const say = (hi: string, en: string) => (isHi ? hi : en);
  const a = signs[first.planets.Moon.sign_index], b = signs[last!.planets.Moon.sign_index];
  const at = clockWords(changeMinute(first.planets.Moon, last!.planets.Moon), isHi);
  return (
    <div className={css.two}>
      <h3>{say("उस दिन चंद्रमा ने राशि बदली थी", "The Moon changed its sign that day")}</h3>
      <p>{say(`इसलिए समय के बिना दो राशियां हो सकती हैं। जन्म ${at} से पहले हुआ या बाद में, बस इतना याद करने से राशि पक्की हो जाएगी।`,
        `So without the time there are two possible signs. It is enough to know whether you were born before or after ${at}.`)}</p>
      <div className={css.pair}>
        {([[a, say(`${at} से पहले जन्म`, `Born before ${at}`)], [b, say(`${at} के बाद जन्म`, `Born after ${at}`)]] as const).map(([s, when]) => (
          <Link key={s.slug} href={`/rashifal-2027/${s.slug}/`}>
            <span>{when}</span><strong>{isHi ? s.nameHi : s.name}</strong><em>{say("राशिफल देखें →", "Open →")}</em>
          </Link>
        ))}
      </div>
      <p className={css.small}>{say("समय पता चल जाए तो ऊपर भर दीजिए, चार्ट और कार्ड भी बन जाएगा।", "When you find out the time, fill it in above: then you also get the chart and the card.")}</p>
    </div>
  );
}

function OneSign({ found: { birth, first, last }, signs, price, isHi }: { found: Found; signs: FinderSign[]; price: number; isHi: boolean }) {
  const say = (hi: string, en: string) => (isHi ? hi : en);
  const [mode, setMode] = useState<"lagna" | "moon">("lagna");
  const moon = first.planets.Moon, sign = signs[moon.sign_index], name = isHi ? sign.nameHi : sign.name;
  const sun = signs[sunSign(first)], sunB = last ? signs[sunSign(last)] : sun, sunName = isHi ? sun.nameHi : sun.name;
  // without the time a nakshatra counts only when the whole day had the same one
  const star = !last || last.moon_nakshatra.index === first.moon_nakshatra.index ? first.moon_nakshatra : null;
  const pada = star && (!last || last.moon_nakshatra.pada === star.pada) ? star.pada : null;
  const starName = star && (isHi ? star.name_hi : star.name);
  const [hour, minute] = (birth.tob ?? "0:0").split(":").map(Number), shift = minutesToChange(moon);
  const other = !last && Math.abs(shift) <= NEAR ? signs[(moon.sign_index + (shift < 0 ? 11 : 1)) % 12] : null;
  const turned = clockWords(hour * 60 + minute + shift, isHi);
  const moved = last ? NINE.filter((p) => p !== "Moon" && last.planets[p].sign_index !== first.planets[p].sign_index) : [];
  const view = last ? "moon" : mode;
  const chart = { ascSignIndex: first.ascendant.sign_index, ascDegrees: first.ascendant.degrees, ascDms: first.ascendant.dms, planets: first.planets, mode: view } as const;
  const lord = LORDS[moon.sign_index], lagna = signs[first.ascendant.sign_index];
  return (
    <>
      <div className={css.result}>
        <div>
          <p className={css.eyebrow}>{say("आपकी राशि (चंद्र राशि)", "Your Moon sign")}</p>
          <h3 className={css.sign}>{name} <small>{isHi ? sign.name : sign.nameHi}</small></h3>
          <p>{last
            ? say(`उस दिन चंद्रमा पूरे दिन ${name} राशि में था, इसलिए जन्म का समय न होने पर भी यह राशि पक्की है।`, `The Moon was in ${name} that whole day, so the sign is certain even without the birth time.`)
            : say(`जन्म के समय चंद्रमा ${name} राशि में था।`, `The Moon was in ${name} when you were born.`)}
            {starName && <>{" "}{say(`नक्षत्र ${starName}${pada ? `, चरण ${pada}` : ""}।`, `Nakshatra ${starName}${pada ? `, pada ${pada}` : ""}.`)}</>}</p>
          {sun === sunB && (
            <p className={css.sun}>{sun === sign
              ? say(`जन्म की तारीख वाली राशि (sun sign) भी ${sunName} ही है।`, `The sign of your birth date (sun sign) is ${sunName} too.`)
              : say(`जन्म की तारीख वाली राशि (sun sign) ${sunName} है। राशिफल चंद्र राशि से पढ़ा जाता है, इसलिए आपके लिए ${name} का राशिफल है।`,
                `The sign of your birth date (sun sign) is ${sunName}. A rashifal is read by the Moon sign, so ${name} is the one for you.`)}</p>
          )}
          {other && (
            <p className={css.near}>{say(`ध्यान दें: चंद्रमा ने ${turned} पर राशि बदली थी और आपका समय उसके बहुत पास है। समय थोड़ा भी अलग हुआ तो राशि ${other.nameHi} होगी, इसलिए जन्म का समय एक बार पक्का कर लीजिए।`,
              `Please note: the Moon changed its sign at ${turned}, very near your time. If the time is a little different, the sign is ${other.name}, so please check your birth time once.`)}</p>
          )}
          <div className={css.book}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/rashifal-2027/${sign.slug}-cover.webp`} width={640} height={905} alt="" />
            <div>
              <p><strong>{say("2027 में शनि:", "Saturn in 2027:")}</strong> {isHi ? sign.shani : sign.shaniEn}</p>
              <Link className="btn btn-primary" href={`/rashifal-2027/${sign.slug}/`}>{say(`${name} राशिफल 2027, ₹${price}`, `${name} Rashifal 2027, ₹${price}`)}</Link>
              <p className={css.small}>{say("पहले अंदर के नमूना पेज फ्री में देख लीजिए।", "Look at the free sample pages first. The PDF is in Hindi.")}</p>
            </div>
          </div>
        </div>
        <div className={css.chart}>
          {!last && (
            <div className={css.tabs} role="group" aria-label={say("कौन सा चार्ट", "Which chart")}>
              {([["lagna", say("लग्न कुंडली", "Lagna chart")], ["moon", say("चंद्र कुंडली", "Moon chart")]] as const).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>
              ))}
            </div>
          )}
          <KundliChart {...chart} bare={!!last} />
          <p className={css.small}>{last
            ? say("चंद्र कुंडली: चंद्रमा की राशि पहले घर में। लग्न कुंडली के लिए जन्म का समय चाहिए।", "Moon chart: the Moon's sign is the first house. The lagna chart needs the birth time.")
            : view === "moon" ? say("चंद्र कुंडली: चंद्रमा की राशि पहले घर में।", "Moon chart: the Moon's sign is the first house.")
              : say(`लग्न ${lagna.nameHi}। चार्ट में “चं” चंद्रमा है, और उसके घर का नंबर आपकी राशि का नंबर है (${moon.sign_index + 1} = ${sign.nameHi})।`,
                `Lagna ${lagna.name}. “चं” is the Moon; the number in its house is the number of your sign (${moon.sign_index + 1} = ${sign.name}).`)}
            {moved.length > 0 && <>{" "}{say(`उस दिन ${moved.map((p) => PLANET_HI[p]).join(", ")} ने भी राशि बदली थी, इसलिए चार्ट में इनकी जगह समय से बदल सकती है।`,
              `${moved.join(", ")} also changed sign that day, so their place in the chart depends on the time.`)}</>}</p>
        </div>
      </div>
      <Card isHi={isHi} card={{
        rashi: name, under: say(`चंद्र राशि · ${sign.name}`, `Moon sign · ${sign.nameHi}`),
        facts: [
          ...(starName ? [[say("नक्षत्र", "Nakshatra"), starName] as [string, string]] : []),
          ...(pada ? [[say("चरण", "Pada"), String(pada)] as [string, string]] : []),
          ...(last ? [] : [[say("लग्न", "Lagna"), isHi ? lagna.nameHi : lagna.name] as [string, string]]),
          [say("राशि स्वामी", "Sign lord"), isHi ? PLANET_HI[lord] : lord],
        ],
        chart, chartName: view === "moon" ? say("चंद्र कुंडली", "Moon chart") : say("लग्न कुंडली", "Lagna chart"),
      }} />
    </>
  );
}

/** The free card: drawn again as the name is typed, saved or handed to WhatsApp from the visitor's own device. */
function Card({ card, isHi }: { card: Omit<RashiCard, "title" | "invite">; isHi: boolean }) {
  const say = (hi: string, en: string) => (isHi ? hi : en);
  const [name, setName] = useKept("cardName", "");
  const [pic, setPic] = useState<{ url: string; file: File } | null>(null);
  const [failed, setFailed] = useState(false);
  const [told, setTold] = useState<"" | "press" | "saved" | "attach">("");
  const phone = useSyncExternalStore(never, canSend, () => false);
  const who = name.trim();
  const title = who ? say(`${who} की राशि`, `${who}’s Moon sign`) : say("मेरी राशि", "My Moon sign");
  const draw = useEffectEvent(() => drawRashiCard({ ...card, title, invite: say("अपनी राशि फ्री में जानिए", "Find your Moon sign, free") }));
  const what = [title, card.rashi, card.chartName, ...card.facts.flat()].join("|");
  useEffect(() => {
    let on = true, url = "";
    const wait = setTimeout(async () => {
      try {
        const blob = await draw();
        if (!on) return;
        url = URL.createObjectURL(blob);
        setPic({ url, file: new File([blob], "AstroShivanii-Rashi.jpg", JPEG) }); setFailed(false);
      } catch { if (on) setFailed(true); }
    }, 250);
    return () => { on = false; clearTimeout(wait); if (url) setTimeout(() => URL.revokeObjectURL(url), 2000); };
  }, [what]);

  async function take(send: boolean) {
    if (!pic) return;
    const went = send ? await handOver(pic.file, say(`मेरी राशि ${card.rashi} है। अपनी राशि फ्री में जानिए: https://astroshivanii.com/rashifal-2027/`,
      `My Moon sign is ${card.rashi}. Find yours, free: https://astroshivanii.com/rashifal-2027/`)) : "no";
    if (went === "no") { save(pic.file.name, pic.file); setTold(send ? "attach" : "saved"); } else setTold(went === "press" ? "press" : "");
  }

  if (failed) return null; // a browser without a canvas: the result above is complete without the card
  return (
    <div className={css.card}>
      <div className={css.pic}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {pic && <img src={pic.url} width={1080} height={1350} alt={`${title}: ${card.rashi}`} />}
      </div>
      <div>
        <h3>{say("आपका राशि कार्ड, फ्री", "Your free Moon sign card")}</h3>
        <p>{say("नाम लिखिए, कार्ड पर आ जाएगा। नाम आपके फोन या कंप्यूटर में ही रहता है, हमें नहीं मिलता। जन्म की तारीख और समय कार्ड पर नहीं हैं।",
          "Type a name and it appears on the card. The name stays on your device, we do not receive it. The card does not show the date or time of birth.")}</p>
        <label className="form-label" htmlFor="rashi-card-name">{say("कार्ड पर नाम (ऑप्शनल)", "Name on the card (optional)")}</label>
        <input id="rashi-card-name" className="form-input" value={name} maxLength={28} autoComplete="off" onChange={(e) => setName(e.target.value)} />
        <div className={css.take}>
          {phone && <button type="button" className="btn btn-ghost btn-sm" disabled={!pic} onClick={() => void take(true)}>{say("WhatsApp पर भेजें", "Send on WhatsApp")}</button>}
          <button type="button" className="btn btn-ghost btn-sm" disabled={!pic} onClick={() => void take(false)}>⤓ {say("कार्ड सेव करें", "Save the card")}</button>
        </div>
        <p role="status" className={css.small} hidden={!told}>
          {told === "press" && say("कार्ड तैयार है। ‘WhatsApp पर भेजें’ एक बार और दबाएँ।", "The card is ready. Press ‘Send on WhatsApp’ once more.")}
          {told === "saved" && say("कार्ड सेव हो गया।", "The card is saved.")}
          {told === "attach" && say("कार्ड सेव हो गया। WhatsApp में चैट खोलकर इसे जोड़ दें।", "The card is saved. Open your chat in WhatsApp and attach it.")}
          {told && told !== "press" && /Instagram|FBAN|FBAV|; wv\)/.test(navigator.userAgent) && say(" कार्ड न मिले तो यह पेज Chrome में खोलकर दोबारा दबाएँ।", " If you cannot find it, open this page in Chrome and press again.")}
        </p>
      </div>
    </div>
  );
}
