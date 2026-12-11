"use client";

import Link from "next/link";
import { ArrowLeftIcon, LockKeyIcon, ScrollIcon } from "@phosphor-icons/react";
import { useLanguage } from "@/components/LanguageProvider";

export default function LegalPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-12 px-6 pb-24 pt-40">
      <h1 className="heading-4 sm:heading-3">{t("legal.title")}</h1>

      <section id="privacy" className="scroll-mt-32 rounded-3xl bg-white p-8 ring-1 ring-navy/10">
        <h2 className="flex items-center gap-2 heading-5">
          <LockKeyIcon size={24} weight="bold" className="text-mint-dark" aria-hidden />
          {t("legal.privacyTitle")}
        </h2>
        <div className="mt-4 flex flex-col gap-4 body-3 text-navy/70">
          <p>{t("legal.privacy1")}</p>
          <p>{t("legal.privacy2")}</p>
          <p>{t("legal.privacy3")}</p>
        </div>
      </section>

      <section id="terms" className="scroll-mt-32 rounded-3xl bg-white p-8 ring-1 ring-navy/10">
        <h2 className="flex items-center gap-2 heading-5">
          <ScrollIcon size={24} weight="bold" className="text-mint-dark" aria-hidden />
          {t("legal.termsTitle")}
        </h2>
        <div className="mt-4 flex flex-col gap-4 body-3 text-navy/70">
          <p>{t("legal.terms1")}</p>
          <p>{t("legal.terms2")}</p>
        </div>
      </section>

      <Link href="/" className="btn self-start px-3 py-2 button-md text-navy hover:bg-navy/5">
        <ArrowLeftIcon size={20} weight="bold" aria-hidden />
        {t("legal.back")}
      </Link>
    </div>
  );
}
