"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { DESK_OPEN } from "@/lib/config";

export default function Navbar() {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on route change — adjusted while rendering (React's
  // pattern for resetting state when a value changes) instead of in an
  // effect, which needed an extra render after every navigation.
  const [menuPath, setMenuPath] = useState(pathname);
  if (pathname !== menuPath) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  // The open menu is a step of its own in the browser's history: Back shuts it and stays on the page.
  useEffect(() => {
    const onPop = () => { if (!window.history.state?.menu) setMenuOpen(false); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  function toggleMenu() {
    if (!menuOpen) window.history.pushState({ ...window.history.state, menu: true }, "");
    else if (window.history.state?.menu) window.history.back();
    setMenuOpen(!menuOpen);
  }
  /** A link of the menu takes the menu's step (`replace`), so one Back returns to the page it was opened on. */
  const toThisPage = (e: React.MouseEvent) => (e.target as Element).closest("a")?.pathname === window.location.pathname;
  function onMenuLink(e: React.MouseEvent) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !(e.target as Element).closest("a")) return;
    if (toThisPage(e)) toggleMenu(); else setMenuOpen(false);
  }

  const PAGES = [["/", t("nav.home")], ["/tools", t("nav.tools")], ["/readings", t("nav.readings")], ...(DESK_OPEN ? [["/astrologer", lang === "hi" ? "ज्योतिषियों के लिए" : "For astrologers"]] : []), ["/guides", t("nav.guides")], ["/about", t("nav.about")], ["/contact", t("nav.contact")], ["/account", lang === "hi" ? "मेरा अकाउंट" : "My Account"]];
  const links = (inMenu: boolean) => PAGES.map(([href, name]) => <li key={href} className={href === "/" || href === "/contact" ? "nav-roomy" : undefined}><Link href={href} replace={inMenu}>{name}</Link></li>);

  return (
    <>
      <div className="invocation-strip">{t("hero.invocation")}</div>
      <nav
        className={`nav${scrolled ? " nav-scrolled" : ""}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="nav-inner">
          <Link href="/" className="nav-logo" aria-label="Astrologer Shivanii home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={34} height={34} className="nav-logo-mark" />
            <span>
              Astrologer Shivanii
              <span className="nav-logo-hi">ज्योतिषाचार्य शिवानी</span>
            </span>
          </Link>

          <ul className="nav-links" role="list">
            {links(false)}
          </ul>

          <div className="nav-actions">
            <button
              className={`lang-toggle ${lang === "en" ? "active" : ""}`}
              onClick={() => setLang("en")}
              aria-label="Switch to English"
            >
              EN
            </button>
            <button
              className={`lang-toggle ${lang === "hi" ? "active" : ""}`}
              onClick={() => setLang("hi")}
              aria-label="हिंदी में बदलें"
            >
              हिं
            </button>
            <Link href="/book" className="btn btn-primary btn-sm nav-book-btn">
              {t("nav.book")}
            </Link>
            <button
              type="button"
              className="nav-hamburger"
              aria-label={menuOpen ? "Close menu / मेनू बंद करें" : "Open menu / मेनू खोलें"}
              aria-expanded={menuOpen}
              onClick={toggleMenu}
            >
              <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
            </button>
          </div>
        </div>

        {/* Mobile dropdown — nav-links are display:none below 768px */}
        {menuOpen && (
          <div className="nav-mobile-menu">
            <ul role="list" onClickCapture={(e) => { if (toThisPage(e)) e.preventDefault(); }} onClick={onMenuLink}>
              {links(true)}
              <li>
                <Link href="/book" replace className="btn btn-primary btn-sm" style={{ marginTop: "0.5rem" }}>
                  {t("nav.book")}
                </Link>
              </li>
            </ul>
          </div>
        )}
      </nav>
    </>
  );
}
