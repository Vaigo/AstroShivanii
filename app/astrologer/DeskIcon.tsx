/** The desk's own small drawings: one for every tool, and the marks its buttons use on a phone. 24 by 24, one stroke, the text's colour. */
import type { ReactNode } from "react";

const dot = (x: number, y: number, r = 1.5) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />;
const DRAWN: Record<string, ReactNode> = {
  // the tools
  today: <path d="M3.5 6.2L5 7.7 8 4.6M11.5 6.3H21M3.5 12.4L5 13.9l3-3.1M11.5 12.5H21M3.5 18.6L5 20.1 8 17M11.5 18.7H21" />,
  main: <path d="M3 3h18v18H3zM3 3l18 18M21 3L3 21M12 3l9 9-9 9-9-9z" />,
  topic: <><circle cx="12" cy="12" r="9" /><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.2-2.6 3.8" />{dot(12, 17, 1.1)}</>,
  varga: <path d="M3 3h18v18H3zM8 8h8v8H8zM8 3v5M12 3v5M16 3v5M8 16v5M12 16v5M16 16v5M3 8h5M3 12h5M3 16h5M16 8h5M16 12h5M16 16h5" />,
  two: <path d="M2 7h9v10H2zM13 7h9v10h-9zM6.5 7L11 12l-4.5 5L2 12zM17.5 7l4.5 5-4.5 5-4.5-5z" />,
  yoga: <><path d="M12 6.5L6 17h12z" /><circle cx="12" cy="5" r="2.6" fill="currentColor" stroke="none" /><circle cx="5.5" cy="17.5" r="2.6" fill="currentColor" stroke="none" /><circle cx="18.5" cy="17.5" r="2.6" fill="currentColor" stroke="none" /></>,
  special: <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.3l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />,
  dasha: <path d="M6 3h12M6 21h12M7.5 3v3.2c0 2.7 4.5 4.1 4.5 5.8s-4.5 3.1-4.5 5.8V21M16.5 3v3.2c0 2.7-4.5 4.1-4.5 5.8s4.5 3.1 4.5 5.8V21" />,
  otherdasha: <path strokeWidth={3} d="M4 6h7M9 12h7M14 18h6" />,
  gochar: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" /><circle cx="18" cy="6" r="2.7" fill="currentColor" stroke="var(--under, #fffdf7)" strokeWidth={1.5} /></>,
  skyfind: <><circle cx="10.5" cy="10.5" r="7.5" /><path d="M16 16l5 5" />{dot(10.5, 10.5, 2.8)}</>,
  skymonth: <><path d="M4 5h16v16H4zM4 10h16M8.5 2.8v4M15.5 2.8v4" />{[8, 12, 16].map((x) => dot(x, 13.6, 1.1))}{[8, 12].map((x) => dot(x, 17.3, 1.1))}</>,
  sadesati: <path d="M8 3v13M5 6.5h7M8 11.5c1.2-2.3 6.8-2.6 6.8 1.2 0 2.8-2.8 3.6-2.8 5.9 0 1.6 1.8 2.2 3.4 1.2" />,
  sbc: <path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" />,
  varsh: <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.3M12 19.2v2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M2.5 12h2.3M19.2 12h2.3M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></>,
  sudarshana: <><circle cx="12" cy="12" r="9.3" /><circle cx="12" cy="12" r="5.7" />{dot(12, 12, 2.2)}</>,
  events: <path d="M5 21.5V3.5h13l-2.6 4.5 2.6 4.5H5" />,
  shadbala: <path strokeWidth={3} d="M5 20v-6M12 20V9M19 20V4" />,
  ashtak: <>{[5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => dot(x, y, x + y === 24 && x !== 12 ? 1.1 : 2.2)))}</>,
  jaimini: <path d="M7 3.5h11a2 2 0 0 1 2 2V8h-4M16 5.5V18a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 3 18v-2h8v2a2.5 2.5 0 0 0 2.5 2.5M7 16V5.5a2 2 0 0 1 2-2M10 8.5h3M10 12h3" />,
  numbers: <path d="M9.5 3.5L7 20.5M17 3.5l-2.5 17M4.5 8.7h16M3.5 15.3h16" />,
  kp: <><circle cx="12" cy="12" r="9.3" /><path d="M16.5 7.5l-2.7 6.3-6.3 2.7 2.7-6.3z" /></>,
  lalkitab: <path d="M4 19.3V5a2.3 2.3 0 0 1 2.3-2.3H20v18.6H6.2A2.1 2.1 0 0 1 4 19.3c0-1.2 1-2.1 2.2-2.1H20M9 7.5h6.5" />,
  medini: <><circle cx="12" cy="12" r="9.3" /><path d="M2.7 12h18.6M12 2.7c2.6 2.6 3.9 5.7 3.9 9.3s-1.3 6.7-3.9 9.3c-2.6-2.6-3.9-5.7-3.9-9.3s1.3-6.7 3.9-9.3z" /></>,
  report: <path d="M13.5 2.7H6v18.6h13V8.2zM13.5 2.7v5.5H19M9.2 12.5h6.5M9.2 16.5h6.5" />,
  milan: <><circle cx="8.7" cy="13.5" r="6" /><circle cx="15.3" cy="10.5" r="6" /></>,
  muhurta: <path d="M4 5h16v16H4zM4 10h16M8.5 2.8v4M15.5 2.8v4M8.7 15.3l2.3 2.3 4.3-4.3" />,
  panchang: <path d="M2.5 19.5h19M6 19.5a6 6 0 0 1 12 0M12 6.5v3M4.7 11.2l1.7 1.7M19.3 11.2l-1.7 1.7M9.5 6L12 3.5 14.5 6" />,
  post: <><path d="M4 3h16v18H4zM4 16.2h16" /><path d="M7.5 12.6a4.5 4.5 0 0 1 9 0" />{dot(12, 12.2, 1.7)}<path d="M9 18.7h6" /></>,
  eclipse: <><circle cx="12" cy="12" r="9" /><path fill="currentColor" stroke="none" d="M14.5 3.4a9 9 0 1 1-8.7 15.1A10.8 10.8 0 0 0 14.5 3.4z" /></>,
  prashna: <><path d="M4 4h16v12.5h-8L7.5 21v-4.5H4z" /><path d="M10 8.5a2 2 0 0 1 4 .4c0 1.3-2 1.5-2 2.6" />{dot(12, 13.6, .9)}</>,
  settings: <><path d="M3 7h9M18 7h3M3 17h3M12 17h9" /><circle cx="15" cy="7" r="2.6" /><circle cx="9" cy="17" r="2.6" /></>,
  // the buttons
  all: <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />,
  search: <><circle cx="10.5" cy="10.5" r="7" /><path d="M15.8 15.8L21 21" /></>,
  plus: <path d="M12 4.5v15M4.5 12h15" />,
  down: <path d="M6 9l6 6 6-6" />,
  next: <path d="M9 6l6 6-6 6" />,
  save: <path d="M12 3.5v11.5M7 10.5l5 5 5-5M4 20h16" />,
  wa: <><path d="M3.6 20.4l1.3-4.4a8.7 8.7 0 1 1 3.3 3.2z" /><path fill="currentColor" stroke="none" d="M9.3 7.6c.4 0 .6.1.8.5l.8 1.8c.1.3 0 .5-.2.8l-.6.8c.6 1.2 1.5 2.1 2.8 2.7l.8-.8c.2-.3.5-.3.8-.2l1.7.8c.4.2.5.5.4.9-.2 1.2-1.4 1.9-2.6 1.7-3.3-.6-6-3.3-6.5-6.3-.2-1.3.6-2.6 1.8-2.7z" /></>,
  edit: <path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5" />,
  bin: <path d="M4 6.5h16M9 6.5V3.5h6v3M6 6.5l1 14h10l1-14M10 10.5v6M14 10.5v6" />,
};

export default function DeskIcon({ name, size = 24, stroke = 1.7 }: { name: string; size?: number; stroke?: number }) {
  return <svg className="wb-ic" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{DRAWN[name]}</svg>;
}
