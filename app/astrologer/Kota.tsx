"use client";
/** Kota chakra, the fort: the 28 stars from the birth star in four rings around a pillar, and which grahas go in or come out. */
import { fmtDate, GRAHA, GRAHAS, type Client, type Graha, type SbcData } from "./data";
import { FORT_RING, FORT_WAY, fortLines, fortSays } from "./chakras";
import { ChartCard, G, Glance, say, Table, Tag } from "./ui";
import { STAR28, STAR28_SHORT } from "./words";

const EDGE = [258, 200, 142, 84] as const, MID = [229, 171, 113] as const, RINGS = ["bahya", "prakara", "durgantara", "stambha"] as const;

/** Where the nth star from the birth star stands: in by the corner, out by the middle of the side, seven stars to a side. */
function seat(n: number): [number, number] {
  const k = n % 7;
  let [x, y] = k < 3 ? [-MID[k], -MID[k]] : k === 3 ? [0, -54] : [0, -MID[6 - k]];
  for (let s = Math.floor(n / 7); s > 0; s--) [x, y] = [-y, x];
  return [x, y];
}
/** Small arrows on the ring lines: inwards at the corners, outwards at the middle of the sides. */
const ARROWS = EDGE.slice(1).flatMap((e) => [0, 1, 2, 3].flatMap((s) => {
  const turn = ([x, y]: [number, number]): [number, number] => { for (let i = 0; i < s; i++) [x, y] = [-y, x]; return [x, y]; };
  const path = (...pts: Array<[number, number]>) => `M${pts.map((p) => turn(p).join(" ")).join("L")}`;
  return [path([-e - 4, -e + 5], [-e + 5, -e + 5], [-e + 5, -e - 4]), path([-6, -e + 3], [0, -e - 4], [6, -e + 3])];
}));

export default function Kota({ d, at, client, hi, pick, setPick }: { d: SbcData; at: string; client: Client; hi: boolean; pick: Graha | null; setPick: (g: Graha | null) => void }) {
  const f = d.fort, ends = [["lord", f.lord], ["guard", f.guard]] as const;
  const wheel = (
    <svg className="wb-chart wb-square wb-fort" viewBox="-264 -264 528 528" role="img" aria-label={hi ? "कोट चक्र" : "Kota chakra"}>
      {EDGE.map((e, i) => <rect key={e} className={`band ${RINGS[i]}`} x={-e} y={-e} width={2 * e} height={2 * e} />)}
      {ARROWS.map((p) => <path key={p} className="way" d={p} />)}
      {RINGS.map((r, i) => <text key={r} className="name" x={i === 3 ? 0 : MID[i] / 2} y={i === 3 ? 5 : MID[i] + 5} textAnchor="middle" fontSize={16}>{say(FORT_RING[r].short, hi)}</text>)}
      {Array.from({ length: 28 }, (_, n) => {
        const [x, y] = seat(n), star = (d.birth.star + n) % 28, here = GRAHAS.filter((g) => f.planets[g].n === n), per = here.length > 4 ? 3 : 2, size = here.length > 4 ? 15 : here.length > 2 ? 17 : hi ? 23 : 21, tall = here.length > 2 ? size : 0;
        return (
          <g key={n}>
            {n === 0 && <rect className="ring" x={x - 26} y={y - 26} width={52} height={52} rx={6} />}
            <text className="star" x={x} y={y - (here.length ? 7 : -6)} textAnchor="middle" fontSize={hi ? 19 : 18}>{say(STAR28_SHORT[star], hi)}</text>
            {here.map((g, i) => { const row = Math.floor(i / per), mine = Math.min(per, here.length - row * per), gx = x + ((i % per) - (mine - 1) / 2) * (size + (hi ? 4 : 6)), gy = y + (tall ? 6 : 13) + row * tall, on = g === pick; return (
              <g key={g} className={`wb-tok tap${on ? " on" : ""}`} onClick={() => setPick(on ? null : g)}>
                <rect className="hit" x={gx - 12} y={gy - 11} width={24} height={size > 17 ? 24 : 18} rx={5} />
                <text x={gx} y={gy + size * 0.38} textAnchor="middle" fontSize={size} style={on ? undefined : { fill: GRAHA[g].ink }}>{hi ? GRAHA[g].shortHi : GRAHA[g].shortEn}</text>
                {ends.map(([who, x1], j) => x1 === g && <path key={who} className={who} d={`M${gx - size / 2} ${gy + size * 0.38 + 3 + j * 3.5}h${size}`} />)}
              </g>
            ); })}
          </g>
        );
      })}
    </svg>
  );
  const row = (g: Graha) => { const p = f.planets[g], s = fortSays(g, p), q = d.planets[g]; return { key: g, cells: [
    <span key="g"><G g={g} hi={hi} />{ends.map(([who, x]) => x === g && <small key={who} className="wb-role">{who === "lord" ? (hi ? "कोट स्वामी" : "Fort lord") : hi ? "कोट पाल" : "Fort guard"}</small>)}</span>,
    <span key="r"><b>{say(FORT_RING[p.ring], hi)}</b>{p.way && <small className="wb-role">{say(FORT_WAY[p.way], hi)}</small>}</span>, <Tag key="t" k={s.k}>{say(s, hi)}</Tag>,
    <>{say(STAR28[q.star], hi)} <small className="nw">{hi ? `(${p.n + 1}वाँ)` : `(${p.n + 1})`}</small>{q.retrograde && g !== "Rahu" && g !== "Ketu" && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>] }; };
  return (
    <>
      <Glance hi={hi} lines={fortLines(d, hi)} />
      <div className="wb-split">
        <ChartCard title={`${hi ? "कोट चक्र" : "Kota chakra"}, ${fmtDate(at, hi)}`} client={client} hi={hi} lagna={0} signs={d.natal} style="north" label="" draw={wheel}>
          <p className="wb-key in"><i className="mine" />{hi ? "जन्म नक्षत्र" : "Birth star"}<i className="lord" />{hi ? "कोट स्वामी" : "Fort lord"}<i className="guard" />{hi ? "कोट पाल" : "Fort guard"}</p>
        </ChartCard>
        <section className="wb-card">
          <Table className="wrap wb-inside" on={pick} press={(k) => setPick(pick === k ? null : (k as Graha))} head={hi ? ["ग्रह", "किले में", "मतलब", "नक्षत्र"] : ["Graha", "In the fort", "Meaning", "Star"]} rows={GRAHAS.map(row)} />
          <p className="wb-hint in">{hi ? "कोनों से भीतर का रास्ता है, भुजाओं के बीच से बाहर का। वक्री ग्रह, राहु और केतु उलटे चलते हैं। कोष्ठक में जन्म नक्षत्र से गिनती है। यह चक्र विवाद, मुक़दमे, पद या विरोध के समय देखा जाता है; निर्णय दशा और गोचर से मिलाकर करें।" : "The way in is by the corners, the way out by the middle of the sides. Retrograde grahas, Rahu and Ketu go the other way. In brackets, the count from the birth star. This chakra is read in a dispute, a court case, or when a position is contested; decide together with the dasha and the transits."}</p>
        </section>
      </div>
    </>
  );
}
