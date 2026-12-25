"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

/** One line about the Rashifal 2027 PDFs, for pages people reach from Google (muhurta lists, tarot).
 *  It goes after what the visitor came for, never above it. The price comes in as a prop, so the twelve books' data stays out of the browser bundle. */
export default function EbookPromo({ price }: { price: number }) {
  const isHi = useI18n().lang === "hi";
  return (
    <Link href="/rashifal-2027/" className="ebook-promo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/rashifal-2027/mesh-cover.webp" alt="" width={62} height={88} loading="lazy" />
      <span>
        <strong>{isHi ? "आपकी राशि का 2027 कैसा रहेगा?" : "How will 2027 be for your sign?"}</strong>
        <span>
          {isHi
            ? `पूरे साल का राशिफल, हर महीने का अलग पन्ना। PDF ₹${price} में।`
            : `The whole year in simple Hindi, one page for each month. PDF, ₹${price}.`}
        </span>
      </span>
      <b aria-hidden="true">→</b>
    </Link>
  );
}
