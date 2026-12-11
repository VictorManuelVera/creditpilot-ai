"use client";

import { useEffect, useState } from "react";
import {
  CheckCircleIcon,
  HourglassIcon,
  MagnifyingGlassIcon,
  MinusCircleIcon,
  SparkleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useLanguage } from "./LanguageProvider";
import type { RankedPlatform } from "@/lib/scoring";
import type { RuleResult } from "@/lib/rules";
import type { TranslationKey } from "@/lib/translations";

export type AttemptStatus = "waiting" | "checking" | "approved" | "rejected" | "skipped";
export type Attempt = RankedPlatform & { status: AttemptStatus };
type Tone = "light" | "dark";

/** "AI analyzing profile..." with three steps and skeleton loaders shaped like the ranking. */
export function AnalyzingSteps() {
  const { t } = useLanguage();
  const [done, setDone] = useState(0);
  const steps: TranslationKey[] = ["bot.analysisStep1", "bot.analysisStep2", "bot.analysisStep3"];

  useEffect(() => {
    const timer = setInterval(() => setDone((d) => Math.min(d + 1, steps.length)), 900);
    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 body-4 text-navy">
        <SparkleIcon size={18} weight="fill" className="animate-pulse text-mint" aria-hidden />
        {t("bot.analyzing")}
      </p>
      <ul className="flex flex-col gap-2">
        {steps.map((key, i) => (
          <li
            key={key}
            className={`flex items-center gap-2 caption-4 transition-opacity duration-300 ${i <= done ? "opacity-100" : "opacity-40"}`}
          >
            {i < done ? (
              <CheckCircleIcon size={16} weight="fill" className="shrink-0 text-mint" aria-hidden />
            ) : (
              <span className="skeleton h-4 w-4 shrink-0 rounded-full" />
            )}
            {t(key)}
          </li>
        ))}
      </ul>
      {/* Skeleton of the ranking that is about to appear */}
      <div className="flex flex-col gap-2">
        {[100, 80, 66].map((w) => (
          <div key={w} className="skeleton h-2 rounded-full" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

function barColor(probability: number) {
  if (probability >= 65) return "bg-mint";
  if (probability >= 40) return "bg-amber-400";
  return "bg-rose-400";
}

/** Ranking of the platforms with animated probability bars (scaleX, not width). */
export function RankingBars({ ranking, large = false, tone = "light" }: { ranking: RankedPlatform[]; large?: boolean; tone?: Tone }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShow(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const dark = tone === "dark";

  return (
    <ol className={`flex flex-col ${large ? "gap-4" : "gap-2"}`}>
      {ranking.map((p, i) => (
        <li key={p.name}>
          <div className={`flex justify-between ${large ? "body-2" : "caption-4"} ${dark ? "text-white" : "text-navy"}`}>
            <span>
              <span className={dark ? "text-white/40" : "text-navy/40"}>{i + 1}.</span> {p.name}
            </span>
            <span className={large ? "body-1" : "caption-3"}>{p.probability}%</span>
          </div>
          <div className={`mt-1 w-full overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-navy/10"} ${large ? "h-3" : "h-2"}`}>
            <div
              className={`bar-fill h-full w-full rounded-full ${barColor(p.probability)}`}
              style={{ transform: `scaleX(${show ? p.probability / 100 : 0})`, transitionDelay: `${i * 120}ms` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

const STATUS_STYLE: Record<Tone, Record<AttemptStatus, string>> = {
  light: {
    waiting: "bg-navy/5 text-navy/50",
    checking: "bg-amber-100 text-amber-800",
    approved: "bg-mint/20 text-mint-dark",
    rejected: "bg-rose-100 text-rose-700",
    skipped: "bg-navy/5 text-navy/40",
  },
  dark: {
    waiting: "bg-white/5 text-white/50",
    checking: "bg-amber-400/20 text-amber-200",
    approved: "bg-mint text-navy",
    rejected: "bg-rose-500/20 text-rose-200",
    skipped: "bg-white/5 text-white/30",
  },
};

const STATUS_ICON = {
  waiting: HourglassIcon,
  checking: MagnifyingGlassIcon,
  approved: CheckCircleIcon,
  rejected: XCircleIcon,
  skipped: MinusCircleIcon,
};

/** One at a time application list with live statuses. */
export function ApplicationList({ attempts, large = false, tone = "light" }: { attempts: Attempt[]; large?: boolean; tone?: Tone }) {
  const { t } = useLanguage();
  return (
    <ul className={`flex flex-col ${large ? "gap-2" : "gap-1"}`}>
      {attempts.map((a) => {
        const Icon = STATUS_ICON[a.status];
        return (
          <li
            key={a.name}
            className={`flex items-center justify-between gap-2 rounded-lg px-3 transition-colors duration-300 ${STATUS_STYLE[tone][a.status]} ${
              large ? "py-3 body-4" : "py-1 caption-3"
            } ${a.status === "checking" ? "animate-pulse" : ""}`}
          >
            <span className="flex items-center gap-2">
              <Icon size={large ? 20 : 14} weight="fill" aria-hidden />
              {a.name}
              <span className="font-normal opacity-70">{a.probability}%</span>
            </span>
            <span className="whitespace-nowrap">{t(`status.${a.status}` as TranslationKey)}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Basic requirements checklist: green when passed, red when failed. */
export function RulesList({ rules, large = false, tone = "light" }: { rules: RuleResult[]; large?: boolean; tone?: Tone }) {
  const { t } = useLanguage();
  const dark = tone === "dark";
  return (
    <div className="flex flex-col gap-2">
      {!large && <p className="body-4 text-navy">{t("bot.rulesTitle")}</p>}
      <ul className={`flex flex-col ${large ? "gap-2" : "gap-1"}`}>
        {rules.map((r, i) => {
          const label =
            r.id === "overdue" ? t(r.passed ? "rule.overdue.ok" : "rule.overdue.fail") : t(`rule.${r.id}` as TranslationKey, r.params);
          const style = r.passed
            ? dark
              ? "bg-mint/15 text-mint"
              : "bg-mint/15 text-mint-dark"
            : dark
              ? "bg-rose-500/20 text-rose-200"
              : "bg-rose-100 text-rose-700";
          return (
            <li
              key={r.id}
              className={`pop flex items-center gap-2 rounded-lg px-3 ${large ? "py-2 body-5" : "py-1 caption-4"} ${style}`}
              style={{ animationDelay: `${i * 120}ms`, animationFillMode: "both" }}
            >
              {r.passed ? (
                <CheckCircleIcon size={large ? 20 : 14} weight="fill" className="shrink-0" aria-hidden />
              ) : (
                <XCircleIcon size={large ? 20 : 14} weight="fill" className="shrink-0" aria-hidden />
              )}
              {label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
