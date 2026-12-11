"use client";

import Link from "next/link";
import { LogoIcon } from "@/components/Logo";
import { useLanguage } from "@/components/LanguageProvider";
import { PLATFORMS } from "@/lib/scoring";

export default function HomePage() {
  const { t } = useLanguage();

  const benefits = [
    { icon: "💬", title: t("home.b1.title"), text: t("home.b1.text") },
    { icon: "🛡️", title: t("home.b2.title"), text: t("home.b2.text") },
    { icon: "⚡", title: t("home.b3.title"), text: t("home.b3.text") },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:py-16">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="inline-block rounded-full bg-mint/15 px-3 py-1 text-xs font-semibold text-mint-dark sm:text-sm">
            {t("home.badge")}
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-navy sm:text-5xl xl:text-6xl">
            {t("home.title")}
          </h1>
          <p className="mt-4 text-lg font-medium text-mint-dark sm:text-xl">{t("brand.slogan")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="rounded-xl bg-mint px-6 py-3 text-base font-semibold text-navy shadow-lg shadow-mint/30 transition hover:bg-mint-dark hover:text-white sm:text-lg"
            >
              {t("home.tryDemo")} →
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border-2 border-navy px-6 py-3 text-base font-semibold text-navy transition hover:bg-navy hover:text-white sm:text-lg"
            >
              {t("home.dashboard")}
            </Link>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="relative w-full max-w-md rounded-3xl bg-navy p-8 text-white shadow-2xl">
            <LogoIcon className="absolute -top-8 -right-4 h-20 w-20 drop-shadow-xl" />
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-mint">{t("home.problemTitle")}</h2>
                <p className="mt-1 text-white/85">{t("home.problem")}</p>
              </div>
              <div className="h-px bg-white/15" />
              <div>
                <h2 className="text-lg font-semibold text-mint">{t("home.solutionTitle")}</h2>
                <p className="mt-1 text-white/85">{t("home.solution")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold text-navy sm:text-3xl">{t("home.benefitsTitle")}</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {benefits.map((b) => (
            <div key={b.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-mint/15 text-2xl">
                {b.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{b.title}</h3>
              <p className="mt-1 text-navy/70">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platforms */}
      <section className="mt-12 text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-navy/50">{t("home.platforms")}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {PLATFORMS.map((p) => (
            <span key={p.name} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy shadow-sm ring-1 ring-navy/10">
              {p.name}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
