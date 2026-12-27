"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import type { Crumb } from "./Breadcrumbs";

/** The words that open most trails, so that each page need not repeat them. */
const HI: Record<string, string> = { Home: "होम", "Free Tools": "निःशुल्क टूल्स", Guides: "गाइड", Readings: "परामर्श" };

/** The visible breadcrumb trail. In Hindi mode a crumb shows its `nameHi`, or the word above;
 *  any other crumb shows `name` in both languages. */
export default function BreadcrumbTrail({ crumbs }: { crumbs: Crumb[] }) {
  const { lang } = useI18n();
  const label = (c: Crumb) => (lang === "hi" ? c.nameHi ?? HI[c.name] ?? c.name : c.name);

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {crumbs.map((c, i) => (
        <span key={i}>
          {i > 0 && <span className="breadcrumb-sep" aria-hidden="true">›</span>}
          {c.href ? (
            <Link href={c.href}>{label(c)}</Link>
          ) : (
            <span className="breadcrumb-current" aria-current="page">{label(c)}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
