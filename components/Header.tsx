"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FlaskIcon } from "@phosphor-icons/react";
import { Logo } from "./Logo";
import { useLanguage } from "./LanguageProvider";

/** Small notice shown on every screen. */
export function BetaNotice() {
  const { t } = useLanguage();
  return (
    <div className="flex items-center justify-center gap-2 bg-amber-300 px-4 py-1 text-center caption-3 text-navy">
      <FlaskIcon size={14} weight="bold" aria-hidden />
      {t("beta.notice")}
    </div>
  );
}

function LangSwitch() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="flex rounded-full bg-navy/5 p-0.5" role="group" aria-label="Language">
      {(["en", "es"] as const).map((code) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`btn rounded-full px-3 py-1 caption-3 uppercase ${
            lang === code ? "bg-navy text-white" : "text-navy/60 hover:text-navy"
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu when the page changes
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/demo", label: t("nav.demo") },
    { href: "/dashboard", label: t("nav.dashboard") },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <a
        href="#main"
        className="sr-only rounded-lg bg-mint px-4 py-2 button-sm text-navy focus:not-sr-only focus:absolute focus:left-4 focus:top-12 focus:z-50"
      >
        {t("nav.skip")}
      </a>
      <BetaNotice />

      {/* Floating pill navigation */}
      <div className="px-3 pt-3">
        <nav
          aria-label="Main"
          className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 rounded-2xl bg-white/80 py-2 pl-4 pr-2 shadow-lg shadow-navy/10 ring-1 ring-navy/10 backdrop-blur-xl"
        >
          <Link href="/" aria-label="CreditPilot AI" className="rounded-lg focus-visible:outline-2 focus-visible:outline-mint">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const current = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={`btn rounded-lg px-3 py-2 title-4 ${
                      current ? "bg-navy text-white" : "text-navy/70 hover:bg-navy/5 hover:text-navy"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <LangSwitch />
            {/* Menu toggle: two lines that turn into an X */}
            <button
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={t("nav.menu")}
              className="btn relative h-10 w-10 rounded-xl bg-navy/5 md:hidden"
            >
              <span
                className={`absolute h-0.5 w-5 rounded-full bg-navy transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? "rotate-45" : "-translate-y-1"
                }`}
              />
              <span
                className={`absolute h-0.5 w-5 rounded-full bg-navy transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? "-rotate-45" : "translate-y-1"
                }`}
              />
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile menu: full height panel */}
      <div
        className={`fixed inset-0 -z-10 bg-paper/95 backdrop-blur-2xl transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex h-full flex-col justify-center gap-4 px-8">
          {links.map((link, i) => (
            <li
              key={link.href}
              className="transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: open ? 1 : 0,
                transform: open ? "none" : "translateY(24px)",
                transitionDelay: open ? `${i * 60}ms` : "0ms",
              }}
            >
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`heading-4 ${pathname === link.href ? "text-mint-dark" : "text-navy"}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-navy-deep text-white/60">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-12 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-2">
          <Logo dark />
          <p className="body-6">{t("footer.text")}</p>
        </div>
        <ul className="flex flex-wrap gap-6 body-5">
          <li>
            <Link href="/legal#privacy" className="hover:text-white">
              {t("footer.privacy")}
            </Link>
          </li>
          <li>
            <Link href="/legal#terms" className="hover:text-white">
              {t("footer.terms")}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
