"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { useLanguage } from "./LanguageProvider";

export function BetaNotice() {
  const { t } = useLanguage();
  return (
    <div className="bg-amber-100 px-4 py-1.5 text-center text-xs font-medium text-amber-900 sm:text-sm">
      ⚠️ {t("beta.notice")}
    </div>
  );
}

export function Header() {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/demo", label: t("nav.demo") },
    { href: "/dashboard", label: t("nav.dashboard") },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-navy/10 bg-white/90 backdrop-blur">
      <BetaNotice />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="CreditPilot AI">
          <Logo />
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <nav className="flex items-center gap-1 text-sm font-medium">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-2 py-1.5 sm:px-3 ${
                  pathname === link.href ? "bg-navy text-white" : "text-navy/70 hover:bg-navy/5"
                } ${link.href === "/" ? "hidden sm:block" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {/* EN / ES language switch */}
          <div className="flex overflow-hidden rounded-full border border-navy/20 text-xs font-bold">
            {(["en", "es"] as const).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`px-3 py-1.5 uppercase ${
                  lang === code ? "bg-mint text-navy" : "bg-white text-navy/60 hover:bg-navy/5"
                }`}
                aria-pressed={lang === code}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="mt-auto border-t border-navy/10 py-6 text-center text-xs text-navy/60">
      {t("footer.text")}
    </footer>
  );
}
