"use client";
/** The post of the day: the astrologer chooses the day, the shape and the look, and sends the picture as a status. The photo, the
 *  words and the choices stay in this browser; the name and the number are the ones the report prints. */
import { useEffect, useRef, useState } from "react";
import { SEO_CITIES } from "@/lib/seo-cities";
import { birthOf, type Client, type DayData, type SkyMonthData } from "./data";
import { ask, useAutosave, useMark, type Profile } from "./desk";
import DeskIcon from "./DeskIcon";
import { savePng, sendPng, stampOf, type Sent } from "./download";
import { longDate, move } from "./Panchang";
import { drawPost, loadPhoto, png, postText, SIZE, smallPhoto, type Below, type Look, type Shape } from "./poster";
import { City, nowIn, useHere } from "./Strips";
import { PageHead, Saved, say, SentNote, signed, Switch, useTool, Wait } from "./ui";
import { VARA } from "./words";

interface Kept { shape: Shape; look: Look; below: Below; words: string; photo: string; /** the city's name as it is written on the picture, by the place it was written for */ cities: Record<string, string> }
const KEY = "wb-post", FIRST: Kept = { shape: "status", look: "day", below: "sky", words: "", photo: "", cities: {} };
function useKept(): [Kept, (p: Partial<Kept>) => void] {
  const [kept, set] = useState<Kept>(() => { try { return { ...FIRST, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return FIRST; } });
  return [kept, (p) => set((k) => { const next = { ...k, ...p }; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* it holds until the page closes */ } return next; })];
}
const near = (lat: number, lon: number) => SEO_CITIES.find((c) => Math.abs(c.lat - lat) < 0.12 && Math.abs(c.lon - lon) < 0.12);
/** The first change of sign on the day or after it. The Moon changes every two days and stands among the limbs. */
const turnOf = (m: SkyMonthData | null, day: string) => m?.events.find((e) => e.kind === "sign" && e.planet !== "Moon" && e.at.slice(0, 10) >= day) ?? null;

interface Props { client: Client; hi: boolean; me: Profile; setMe: (m: Profile) => void; /** the day it opens with */ aim: string; go: (tool: string) => void }
export default function Post({ client, hi, me, setMe, aim, go }: Props) {
  const t = (h: string, e: string) => (hi ? h : e);
  const [place, setPlace] = useHere(), today = nowIn(place.tzName).slice(0, 10), tomorrow = move(today, "d", 1);
  const [day, setDay] = useState(aim || today), [kept, keep] = useKept(), mark = useMark(), stamp = stampOf(mark);
  const where = { lat: place.lat, lon: place.lon, timezone: place.tzName }, sky = kept.below === "sky", birth = birthOf(client);
  const one = useTool<DayData>("panchang", { date: day, ...where });
  const month = `${day.slice(0, 7)}-01`, here = useTool<SkyMonthData>("transit/month", sky ? { birth, month: { date: month, ...where } } : null);
  const late = sky && !here.busy && here.data && !turnOf(here.data, day), after = useTool<SkyMonthData>("transit/month", late ? { birth, month: { date: move(month, "m", 1), ...where } } : null);
  const turn = !sky ? null : late ? (after.busy ? null : turnOf(after.data, day)) : here.busy ? null : turnOf(here.data, day);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null), [bad, setBad] = useState(""), [sent, setSent] = useState<Sent | null>(null);
  useEffect(() => { let live = true; if (kept.photo) loadPhoto(kept.photo).then((i) => live && setPhoto(i), () => {}); else void Promise.resolve().then(() => live && setPhoto(null)); return () => { live = false; }; }, [kept.photo]);
  const mine = useAutosave<Profile>((m) => ask("PUT", "profile", m)), write = (m: Profile) => { setMe(m); mine.push(m); };

  const own = hi ? near(place.lat, place.lon)?.hi : near(place.lat, place.lon)?.en, city = kept.cities[place.label] ?? own ?? place.label.split(",")[0];
  const d = one.busy ? null : one.data, ready = !!d && (!sky || !here.busy) && !(late && after.busy);
  const said = d ? signed(postText({ day: d, city, hi, name: me.name, line: me.line, words: kept.words }), { ...stamp, text: stamp.site ? stamp.text : "" }) : "";
  /** The picture itself. It is drawn aside and shown when it is whole, and a slower older one never lands on a newer one. */
  const shown = useRef<HTMLCanvasElement>(null), drawn = useRef<HTMLCanvasElement | null>(null);
  const [W, H] = SIZE[kept.shape];
  useEffect(() => {
    if (!d || !ready) return;
    let live = true;
    void drawPost({ day: d, next: turn, city, hi, shape: kept.shape, look: kept.look, below: kept.below, name: me.name, line: me.line, words: kept.words, photo, stamp }).then((c) => {
      const to = shown.current;
      if (!live || !to) return;
      drawn.current = c; to.width = c.width; to.height = c.height; to.getContext("2d")!.drawImage(c, 0, 0);
    });
    return () => { live = false; };
  }, [d, ready, turn, city, hi, kept.shape, kept.look, kept.below, kept.words, me.name, me.line, photo, stamp.text, stamp.site]); // eslint-disable-line react-hooks/exhaustive-deps -- `stamp` is made anew on every render
  const name = `${t("पंचांग", "Panchang")} ${day}`;
  const send = async () => { if (drawn.current) setSent(await sendPng(name, png(drawn.current), said)); };
  const take = async (files: FileList | null) => { const f = files?.[0]; if (!f) return; setBad(""); try { keep({ photo: await smallPhoto(f) }); } catch { setBad(t("यह फ़ोटो नहीं खुली। JPG या PNG फ़ोटो चुनें।", "This photo did not open. Choose a JPG or PNG.")); } };

  const cityRow = <Row title={t("किस शहर का पंचांग", "The city")}><City place={place} set={setPlace} hi={hi} /></Row>;

  return (
    <section className={(one.busy && one.data) || !ready ? "wb-busy" : ""}>
      <PageHead title={t("आज की पोस्ट", "Post of the day")} sub={t("पंचांग की इमेज आपके नाम और नंबर के साथ। रोज़ अपने WhatsApp स्टेटस और ग्रुप में लगाएँ।", "The day's panchang as a picture, with your name and number. Put it on your WhatsApp status and in your groups every day.")}>
        <div className="wb-send wb-postsend">
          <button type="button" className="wb-new" disabled={!ready} onClick={() => void send()}><DeskIcon name="wa" size={18} />{t("WhatsApp पर भेजें", "Send on WhatsApp")}</button>
          <button type="button" className="wb-get" disabled={!ready} onClick={() => { if (drawn.current) void savePng(name, png(drawn.current)); }}><span className="full">{t("इमेज सेव करें", "Save the picture")}</span><span className="brief">{t("सेव करें", "Save")}</span></button>
        </div>
      </PageHead>
      {sent && <SentNote {...{ sent, hi }} message={said} close={() => setSent(null)} />}
      <div className="wb-clock wb-postday">
        <Switch value={day === today ? "today" : day === tomorrow ? "tomorrow" : "other"} set={(v) => { if (v !== "other") setDay(v === "today" ? today : tomorrow); }} label={t("कौन सा दिन", "Which day")} options={[["today", t("आज", "Today")], ["tomorrow", t("कल", "Tomorrow")]]} />
        <input type="date" value={day} min="1801-01-01" max="2398-12-31" onChange={(e) => e.target.value.length === 10 && setDay(e.target.value)} aria-label={t("तारीख़", "Date")} />
      </div>
      {one.error || !one.data ? <><Wait error={one.error} hi={hi} />{one.error && <div className="wb-card wb-pad">{cityRow}</div>}</> : (
        <div className="wb-post">
          <canvas ref={shown} width={W} height={H} className={kept.shape} role="img" aria-label={`${say(VARA[one.data.weekday], hi)}, ${longDate(one.data.date, hi, { day: "numeric" })}, ${city}`} />
          <div className="wb-card wb-pad">
            <Row title={t("साइज़", "Shape")}><Switch value={kept.shape} set={(shape) => keep({ shape })} label={t("साइज़", "Shape")} options={[["status", t("स्टेटस (लंबी)", "Status (tall)")], ["post", t("ग्रुप और पोस्ट", "Group or post")]]} /></Row>
            <Row title={t("रंग", "Colour")}><Switch value={kept.look} set={(look) => keep({ look })} label={t("रंग", "Colour")} options={[["day", t("वार का रंग", "The day's own")], ["maroon", t("मैरून", "Maroon")], ["light", t("हल्का", "Light")]]} /></Row>
            <Row title={t("पंचांग के नीचे", "Under the panchang")}><Switch value={kept.below} set={(below) => keep({ below })} label={t("पंचांग के नीचे", "Under the panchang")} options={[["sky", t("गोचर", "Transits")], ["cho", t("चौघड़िया", "Choghadiya")], ["none", t("कुछ नहीं", "Nothing")]]} /></Row>
            <div className="wb-face">
              {kept.photo ? <i style={{ backgroundImage: `url(${kept.photo})` }} /> : <i><DeskIcon name="plus" size={22} stroke={2} /></i>}
              <div><b>{t("आपकी फ़ोटो या लोगो", "Your photo or logo")}</b><small>{t("यह सिर्फ़ इसी फ़ोन या कंप्यूटर में रहती है, हमारे पास नहीं आती।", "It stays on this phone or computer only and never comes to us.")}</small>
                <span><label className="wb-get">{kept.photo ? t("बदलें", "Change") : t("फ़ोटो चुनें", "Choose a photo")}<input type="file" accept="image/*" onChange={(e) => { void take(e.target.files).finally(() => { e.target.value = ""; }); }} /></label>
                  {kept.photo && <button type="button" className="wb-link" onClick={() => keep({ photo: "" })}>{t("हटाएँ", "Remove")}</button>}</span>
                {bad && <p className="wb-err" role="alert">{bad}</p>}</div>
            </div>
            <label className="form-group"><span className="form-label">{t("आपका नाम", "Your name")}</span><input className="form-input" value={me.name} maxLength={60} onChange={(e) => write({ ...me, name: e.target.value })} onBlur={mine.flush} /></label>
            <label className="form-group"><span className="form-label">{t("फ़ोन, पता या वेबसाइट", "Phone, address or website")}</span><input className="form-input" value={me.line} maxLength={90} onChange={(e) => write({ ...me, line: e.target.value })} onBlur={mine.flush} /></label>
            <p className="wb-hint">{t("यही नाम और नंबर आपकी PDF रिपोर्ट पर भी छपते हैं।", "The same name and number are printed on your PDF reports.")} <Saved state={mine.state} hi={hi} retry={mine.flush} /></p>
            <label className="form-group"><span className="form-label">{t("आपकी अपनी एक लाइन (चाहें तो)", "A line of your own (if you like)")}</span><input className="form-input" value={kept.words} maxLength={70} placeholder={t("जैसे: आज का दिन शुभ हो", "For example: Have a blessed day")} onChange={(e) => keep({ words: e.target.value })} /></label>
            {cityRow}
            <label className="form-group"><span className="form-label">{t("इमेज पर शहर का नाम", "The city's name on the picture")}</span><input className="form-input" value={city} maxLength={40} onChange={(e) => keep({ cities: { ...kept.cities, [place.label]: e.target.value } })} /></label>
            <p className="wb-hint">{t("फ़ोन पर ‘WhatsApp पर भेजें’ दबाकर WhatsApp चुनें, फिर ‘मेरा स्टेटस’ या कोई ग्रुप।", "On a phone press ‘Send on WhatsApp’, choose WhatsApp and then ‘My status’ or a group.")}
              {!mark?.open && <> {t("इमेज पर हमारा हल्का वॉटरमार्क रहता है।", "The picture carries our light mark.")} <button type="button" className="wb-link" onClick={() => go("report")}>{t(`₹${mark?.price} में हटाएँ`, `Take it off for ₹${mark?.price}`)}</button></>}</p>
          </div>
        </div>
      )}
    </section>
  );
}
const Row = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="wb-postrow"><b>{title}</b>{children}</div>;
