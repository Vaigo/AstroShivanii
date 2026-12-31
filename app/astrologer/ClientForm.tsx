"use client";
import { useState } from "react";
import PlaceSearch, { type Place } from "@/components/PlaceSearch";
import { isLmt, lmtOf, type Client } from "./data";

/** A new chart, or the corrections of a saved one: then only what changed is sent. */
export default function ClientForm({ old, hi, busy, save, back, submit }: { old: Client | null; hi: boolean; busy: boolean; save: (f: Partial<Client>) => void; back?: () => void; /** the button's words, where a chart is made for something else */ submit?: string }) {
  const [name, setName] = useState(old?.name ?? ""); const [dob, setDob] = useState(old?.dob ?? ""); const [tob, setTob] = useState(old?.tob ?? "");
  const [was] = useState<Place | null>(old && { label: old.place, lat: old.lat, lon: old.lon, tzName: old.timezone ?? "" });
  const [place, setPlace] = useState<Place | null>(was);
  // an old birth may be written in the place's own sun time: then the clock is the longitude's, not a zone's
  const wasLmt = !!old && isLmt(old), [lmt, setLmt] = useState(wasLmt), early = lmt || (dob !== "" && dob < "1956-01-01");
  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!place) return;
    // the server works out the birth's own offset from the zone's name, summer time and old local times included
    const moved = place !== was;
    const where = { ...(moved ? { place: place.label, lat: place.lat, lon: place.lon } : {}), ...(moved || lmt !== wasLmt ? (lmt ? { tz: lmtOf(place.lon), timezone: null } : { timezone: place.tzName }) : {}) };
    save({ name: name.trim(), dob, tob, ...where });
  }
  return (
    <form onSubmit={send}>
      <label className="form-group"><span className="form-label">{hi ? "नाम" : "Name"}</span><input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} pattern=".*\S.*" /></label>
      <div className="wb-two">
        <label className="form-group"><span className="form-label">{hi ? "जन्म तारीख़" : "Date of birth"}</span><input className="form-input" type="date" value={dob} onChange={(e) => setDob(e.target.value)} min="1800-01-01" max="2399-12-31" required /></label>
        <label className="form-group"><span className="form-label">{hi ? "जन्म समय" : "Time of birth"}</span><input className="form-input" type="time" value={tob} onChange={(e) => setTob(e.target.value)} required /></label>
      </div>
      <PlaceSearch value={place} onSelect={setPlace} />
      {early && <div className="wb-lmt"><label className="wb-tick"><input type="checkbox" checked={lmt} onChange={(e) => { setLmt(e.target.checked); if (!e.target.checked && !place?.tzName) setPlace(null); /* its zone is not known: the city is chosen again */ }} />{hi ? "जन्म समय उसी जगह की स्थानीय (सूर्य) घड़ी का है" : "The time is the place's own local (sun) time"}</label>
        <p className="wb-hint">{hi ? "पुराने जन्मों के लिए: भारत में 1906 से पहले, मुंबई में 1955 और कोलकाता में 1948 तक भी कई जगह स्थानीय समय लिखा जाता था। चिह्न नहीं लगाएँ तो उस तारीख़ का सरकारी समय अपने आप लगता है।" : "For old births: in India before 1906, and in Bombay until 1955 and Calcutta until 1948, local time was often what was written. Without the tick the official time of that date is used."}</p></div>}
      <button type="submit" className="wb-new" disabled={!place || busy}>{old ? (hi ? "सुधार सेव करें" : "Save the changes") : submit ?? (hi ? "कुंडली बनाएँ और सेव करें" : "Make and save the chart")}</button>
      {back && <button type="button" className="wb-link" onClick={back}>{hi ? "रहने दें" : "Cancel"}</button>}
      {!old && <p className="wb-hint">{hi ? "किसी की जन्म जानकारी उनकी सहमति से ही सेव करें।" : "Save a person's birth details only with their consent."}</p>}
    </form>
  );
}
