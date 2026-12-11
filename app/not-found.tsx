"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { LogoIcon } from "@/components/Logo";
import { useLanguage } from "@/components/LanguageProvider";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <section className="grid-dark flex min-h-screen items-center justify-center px-6 pb-24 pt-40 text-white">
      <div className="flex max-w-[680px] flex-col items-center gap-6 text-center">
        <LogoIcon className="h-16 w-16 rounded-2xl bg-white p-2" />
        <p className="heading-1 text-mint">404</p>
        <h1 className="heading-4 text-hero-dark sm:heading-3">{t("nf.title")}</h1>
        <p className="title-2 text-white/70">{t("nf.text")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/demo" className="btn bg-mint px-6 py-3 button-lg text-navy hover:bg-white">
            {t("home.tryDemo")}
            <ArrowRightIcon size={20} weight="bold" aria-hidden />
          </Link>
          <Link href="/" className="btn px-6 py-3 button-lg text-white/80 hover:text-white">
            {t("legal.back")}
          </Link>
        </div>
      </div>
    </section>
  );
}
