"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Counts one page view per page opened (GrahaAPI backend/app/site_pageviews.py). Sends only the page's path and
 * the site the visitor came from; no cookie, nothing stored in the browser, and the backend keeps no IP (a
 * visitor code that changes every day). Nothing is sent on localhost or a preview copy, or when the browser
 * asks not to be tracked (Do Not Track / Global Privacy Control). The privacy policy describes exactly this.
 */
const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

function optedOut(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1" || nav.msDoNotTrack === "1";
}

export default function PageViews() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || !/(^|\.)astroshivanii\.com$/.test(window.location.hostname) || optedOut()) return;
    if (pathname.startsWith("/admin")) return; // the owner's own panel is not a visit
    // the first page's referrer is the site the visitor came from; later in-app navigations have none
    const first = !sessionRef.used;
    const ref = first ? document.referrer : "";
    sessionRef.used = true;
    // text/plain keeps it a "simple" request: no CORS preflight, so one request per page
    fetch(`${BASE}/v1/site/pageview`, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ path: pathname, ref, first }),
      keepalive: true,
      credentials: "omit",
    }).catch(() => {});
  }, [pathname]);

  return null;
}

// module scope, not storage: it lives only as long as this tab's page does
const sessionRef = { used: false };
