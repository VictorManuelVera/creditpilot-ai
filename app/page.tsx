"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRightIcon,
  CaretDownIcon,
  ChatCircleDotsIcon,
  CheckCircleIcon,
  LightningIcon,
  ListNumbersIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  SparkleIcon,
  TimerIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { LogoIcon } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";
import { TaglineReveal } from "@/components/TaglineReveal";
import { useLanguage } from "@/components/LanguageProvider";
import { PLATFORMS } from "@/lib/scoring";
import type { TranslationKey } from "@/lib/translations";

/** Primary call to action, used at the top and at the bottom of the page. */
function PrimaryCta() {
  const { t } = useLanguage();
  return (
    <Link
      href="/demo"
      className="btn bg-mint px-6 py-3 button-lg text-navy shadow-lg shadow-mint/30 hover:-translate-y-0.5 hover:bg-white"
    >
      {t("home.tryDemo")}
      <ArrowRightIcon size={20} weight="bold" aria-hidden />
    </Link>
  );
}

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <p className={`caption-3 uppercase tracking-widest ${dark ? "text-mint" : "text-mint-dark"}`}>{children}</p>;
}

/** Animated phone in the hero: a short chat that plays in a loop. */
function HeroPhone() {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep((s) => (s + 1) % 7), 1400);
    return () => clearInterval(timer);
  }, []);

  const bars = [
    { name: "Progreser", p: 87 },
    { name: "Galgo", p: 81 },
    { name: "ADI", p: 74 },
  ];

  return (
    <div className="relative mx-auto w-full max-w-sm">
      {/* Soft mint glow behind the phone (flat color, blurred) */}
      <div className="glow absolute inset-8 rounded-full bg-mint/40 blur-3xl" aria-hidden />

      <div className="relative overflow-hidden rounded-[2.5rem] border-8 border-navy-deep bg-white shadow-2xl shadow-black/40">
        <div className="flex items-center gap-3 bg-navy px-4 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
            <LogoIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="title-4 text-white">CreditPilot AI</p>
            <p className="caption-5 text-mint">{t("demo.online")}</p>
          </div>
        </div>
        <div className="chat-bg flex h-96 flex-col justify-end gap-2 p-3">
          {step >= 0 && (
            <div className="pop max-w-[80%] self-start rounded-xl rounded-tl-none bg-white px-3 py-2 body-6 text-navy shadow-sm">
              {t("home.mock.q")}
            </div>
          )}
          {step >= 1 && (
            <div className="pop max-w-[80%] self-end rounded-xl rounded-tr-none bg-bubble px-3 py-2 body-6 text-navy shadow-sm">
              {t("home.mock.a")}
            </div>
          )}
          {step >= 2 && (
            <div className="pop w-[85%] self-start rounded-xl rounded-tl-none bg-white p-3 shadow-sm">
              <p className="mb-2 flex items-center gap-1 caption-3 text-navy">
                <SparkleIcon size={14} weight="fill" className="text-mint" aria-hidden />
                {t("home.mock.analyzing")}
              </p>
              {step === 2 ? (
                <div className="flex flex-col gap-2">
                  <div className="skeleton h-2 w-full rounded-full" />
                  <div className="skeleton h-2 w-4/5 rounded-full" />
                  <div className="skeleton h-2 w-3/5 rounded-full" />
                </div>
              ) : (
                <ul className="flex flex-col gap-2">
                  {bars.map((b) => (
                    <li key={b.name}>
                      <div className="flex justify-between caption-4 text-navy">
                        <span>{b.name}</span>
                        <span className="caption-3">{b.p}%</span>
                      </div>
                      <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-navy/10">
                        <div className="bar-fill h-full rounded-full bg-mint" style={{ transform: `scaleX(${b.p / 100})` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {step >= 4 && (
            <div className="pop flex items-center gap-2 self-start rounded-xl rounded-tl-none bg-white px-3 py-2 body-5 text-navy shadow-sm">
              <SealCheckIcon size={20} weight="fill" className="text-mint" aria-hidden />
              Progreser · {t("home.mock.approved")}
            </div>
          )}
        </div>
      </div>

      {/* Floating cards */}
      <div className="float absolute -left-4 top-24 hidden rounded-2xl bg-white p-3 shadow-xl ring-1 ring-navy/5 sm:block lg:-left-16">
        <p className="caption-4 text-navy/60">Progreser</p>
        <p className="heading-5 text-navy">87%</p>
        <p className="caption-3 text-mint-dark">{t("home.mock.approved")}</p>
      </div>
      <div className="float float-delay absolute -bottom-6 -right-4 hidden max-w-[220px] items-start gap-2 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-navy/5 sm:flex lg:-right-12">
        <ShieldCheckIcon size={24} weight="fill" className="shrink-0 text-mint" aria-hidden />
        <div>
          <p className="title-4 text-navy">{t("home.mock.scoreSafe")}</p>
          <p className="caption-5 text-navy/60">{t("home.mock.scoreSafeText")}</p>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const proofs = [
    { icon: ListNumbersIcon, text: t("home.proof1") },
    { icon: TimerIcon, text: t("home.proof2") },
    { icon: ShieldCheckIcon, text: t("home.proof3") },
  ];

  const benefits = [
    { icon: ChatCircleDotsIcon, title: t("home.b1.title"), text: t("home.b1.text") },
    { icon: ShieldCheckIcon, title: t("home.b2.title"), text: t("home.b2.text") },
    { icon: LightningIcon, title: t("home.b3.title"), text: t("home.b3.text") },
  ];

  const steps = [
    { title: t("home.step1.title"), text: t("home.step1.text") },
    { title: t("home.step2.title"), text: t("home.step2.text") },
    { title: t("home.step3.title"), text: t("home.step3.text") },
  ];

  const today: TranslationKey[] = ["home.today1", "home.today2", "home.today3", "home.today4"];
  const withUs: TranslationKey[] = ["home.with1", "home.with2", "home.with3", "home.with4"];
  const faqs = [1, 2, 3, 4, 5, 6].map((n) => ({
    q: t(`faq.q${n}` as TranslationKey),
    a: t(`faq.a${n}` as TranslationKey),
  }));

  return (
    <>
      {/* HERO */}
      <section className="grid-dark relative overflow-hidden pb-24 pt-40 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col items-start gap-6">
            <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 caption-3 text-mint ring-1 ring-white/15">
              <SparkleIcon size={14} weight="fill" aria-hidden />
              {t("home.badge")}
            </span>
            <h1 className="max-w-[680px] heading-3 text-hero-dark sm:heading-2 xl:heading-1">
              {t("home.title1")}
              <br />
              {t("home.title2")}
              <br />
              {t("home.title3")}
            </h1>
            <p className="max-w-[680px] title-2 text-white/70">{t("home.subtitle")}</p>
            <div className="flex flex-wrap items-center gap-4">
              <PrimaryCta />
              <Link href="/dashboard" className="btn px-3 py-2 button-md text-white/80 hover:text-white">
                {t("home.dashboard")}
                <ArrowRightIcon size={16} aria-hidden />
              </Link>
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              {proofs.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2 body-5 text-white/70">
                  <Icon size={18} weight="bold" className="text-mint" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <HeroPhone />
        </div>
      </section>

      {/* PROBLEM → SOLUTION */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <Reveal className="flex max-w-[680px] flex-col gap-4">
          <Eyebrow>{t("home.psEyebrow")}</Eyebrow>
          <h2 className="heading-4 sm:heading-3">{t("home.psTitle")}</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Reveal className="rounded-3xl bg-white p-8 ring-1 ring-navy/10">
            <h3 className="heading-6 text-navy/60">{t("home.todayTitle")}</h3>
            <ul className="mt-6 flex flex-col gap-4">
              {today.map((k) => (
                <li key={k} className="flex items-start gap-3 body-3 text-navy/70">
                  <XCircleIcon size={24} weight="fill" className="shrink-0 text-rose-400" aria-hidden />
                  {t(k)}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120} className="rounded-3xl bg-navy p-8 text-white shadow-xl shadow-navy/20">
            <h3 className="heading-6 text-mint">{t("home.withTitle")}</h3>
            <ul className="mt-6 flex flex-col gap-4">
              {withUs.map((k) => (
                <li key={k} className="flex items-start gap-3 body-2">
                  <CheckCircleIcon size={24} weight="fill" className="shrink-0 text-mint" aria-hidden />
                  {t(k)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <Reveal className="flex max-w-[680px] flex-col gap-4">
          <Eyebrow>{t("home.benefitsEyebrow")}</Eyebrow>
          <h2 className="heading-4 sm:heading-3">{t("home.benefitsTitle")}</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, text }, i) => (
            <Reveal
              key={title}
              delay={i * 120}
              className="group rounded-3xl bg-white p-8 ring-1 ring-navy/10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint/15 text-mint-dark transition-colors duration-300 group-hover:bg-mint group-hover:text-navy">
                <Icon size={24} weight="bold" aria-hidden />
              </div>
              <h3 className="mt-6 heading-6">{title}</h3>
              <p className="mt-2 body-3 text-navy/70">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TAGLINE REVEAL */}
      <section className="bg-navy py-24 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <TaglineReveal text={t("home.tagline")} />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <Reveal className="flex max-w-[680px] flex-col gap-4">
          <Eyebrow>{t("home.howEyebrow")}</Eyebrow>
          <h2 className="heading-4 sm:heading-3">{t("home.howTitle")}</h2>
        </Reveal>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 120} className="relative flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy heading-6 text-mint">
                  {i + 1}
                </span>
                {i < steps.length - 1 && <span className="hidden h-0.5 flex-1 rounded-full bg-navy/10 md:block" aria-hidden />}
              </div>
              <h3 className="heading-6">{s.title}</h3>
              <p className="body-3 text-navy/70">{s.text}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-16 flex flex-col items-center gap-4 rounded-3xl bg-white p-8 ring-1 ring-navy/10">
          <p className="caption-3 uppercase tracking-widest text-navy/50">{t("home.platforms")}</p>
          <ul className="flex flex-wrap justify-center gap-3">
            {PLATFORMS.map((p) => (
              <li key={p.name} className="rounded-full bg-paper px-4 py-2 title-4 text-navy ring-1 ring-navy/10">
                {p.name}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 pb-24">
        <Reveal className="flex flex-col gap-4">
          <Eyebrow>{t("home.faqEyebrow")}</Eyebrow>
          <h2 className="heading-4 sm:heading-3">{t("home.faqTitle")}</h2>
        </Reveal>
        <ul className="mt-12 flex flex-col gap-3">
          {faqs.map((f, i) => {
            const open = openFaq === i;
            return (
              <li key={f.q} className="rounded-2xl bg-white ring-1 ring-navy/10">
                <button
                  onClick={() => setOpenFaq(open ? null : i)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl px-6 py-4 text-left title-3 focus-visible:outline-2 focus-visible:outline-mint"
                >
                  {f.q}
                  <CaretDownIcon
                    size={20}
                    weight="bold"
                    aria-hidden
                    className={`shrink-0 text-navy/50 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "rotate-180" : ""}`}
                  />
                </button>
                {open && <p className="pop px-6 pb-6 body-3 text-navy/70">{f.a}</p>}
              </li>
            );
          })}
        </ul>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 pb-24">
        <Reveal className="grid-dark relative mx-auto flex max-w-7xl flex-col items-center gap-6 overflow-hidden rounded-3xl px-6 py-16 text-center text-white sm:py-20">
          <LogoIcon className="h-16 w-16 rounded-2xl bg-white p-2" />
          <h2 className="max-w-[680px] heading-4 text-hero-dark sm:heading-3">{t("home.finalTitle")}</h2>
          <p className="max-w-[680px] title-2 text-white/70">{t("home.finalText")}</p>
          <PrimaryCta />
        </Reveal>
      </section>
    </>
  );
}
