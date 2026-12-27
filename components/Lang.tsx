"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

/** One piece of text in the visitor's language, for the pages that are server components. */
export default function Lang({ hi, en }: { hi: ReactNode; en: ReactNode }) {
  const { lang } = useI18n();
  return <>{lang === "hi" ? hi : en}</>;
}
