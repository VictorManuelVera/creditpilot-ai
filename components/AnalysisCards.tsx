"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import type { RankedPlatform } from "@/lib/scoring";
import type { TranslationKey } from "@/lib/translations";

export type AttemptStatus = "waiting" | "checking" | "approved" | "rejected" | "skipped";
export type Attempt = RankedPlatform & { status: AttemptStatus };

/** "AI analyzing profile..." animation with 3 steps that check one after another. */
export function AnalyzingSteps() {
  const { t } = useLanguage();
  const [done, setDone] = useState(0);
  const steps: TranslationKey[] = ["bot.analysisStep1", "bot.analysisStep2", "bot.analysisStep3"];

  useEffect(() => {
    const timer = setInterval(() => setDone((d) => Math.min(d + 1, steps.length)), 900);
    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 font-semibold text-navy">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-mint" />
        </span>
        {t("bot.analyzing")}
      </div>
      <ul className="space-y-1 text-sm">
        {steps.map((key, i) => (
          <li key={key} className={`flex items-center gap-2 ${i <= done ? "text-navy" : "text-navy/35"}`}>
            <span className="w-4 text-center">
              {i < done ? "✅" : i === done ? <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-mint border-t-transparent" /> : "•"}
            </span>
            {t(key)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function barColor(probability: number) {
  if (probability >= 65) return "bg-mint";
  if (probability >= 40) return "bg-amber-400";
  return "bg-rose-400";
}

/** Ranking of the platforms with animated probability bars. */
export function RankingBars({ ranking, large = false }: { ranking: RankedPlatform[]; large?: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShow(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <ol className={large ? "space-y-3" : "space-y-2"}>
      {ranking.map((p, i) => (
        <li key={p.name}>
          <div className={`flex justify-between font-medium ${large ? "text-base" : "text-xs"}`}>
            <span>
              <span className="text-navy/50">{i + 1}.</span> {p.name}
            </span>
            <span className="font-bold">{p.probability}%</span>
          </div>
          <div className={`mt-1 w-full overflow-hidden rounded-full bg-navy/10 ${large ? "h-3" : "h-2"}`}>
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-out ${barColor(p.probability)}`}
              style={{ width: show ? `${p.probability}%` : "0%", transitionDelay: `${i * 120}ms` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

const STATUS_STYLE: Record<AttemptStatus, string> = {
  waiting: "bg-navy/5 text-navy/50",
  checking: "bg-amber-100 text-amber-800",
  approved: "bg-mint/20 text-mint-dark",
  rejected: "bg-rose-100 text-rose-700",
  skipped: "bg-navy/5 text-navy/40",
};

const STATUS_ICON: Record<AttemptStatus, string> = {
  waiting: "⏳",
  checking: "🔍",
  approved: "✅",
  rejected: "❌",
  skipped: "➖",
};

/** One-by-one application list with live statuses. */
export function ApplicationList({ attempts, large = false }: { attempts: Attempt[]; large?: boolean }) {
  const { t } = useLanguage();
  return (
    <ul className={large ? "space-y-2" : "space-y-1.5"}>
      {attempts.map((a) => (
        <li
          key={a.name}
          className={`flex items-center justify-between rounded-lg px-3 py-1.5 ${STATUS_STYLE[a.status]} ${
            large ? "text-base" : "text-xs"
          } ${a.status === "checking" ? "animate-pulse" : ""}`}
        >
          <span className="font-semibold">
            {STATUS_ICON[a.status]} {a.name}
            <span className="ml-1 font-normal opacity-70">({a.probability}%)</span>
          </span>
          <span className="ml-2 whitespace-nowrap font-semibold">{t(`status.${a.status}` as TranslationKey)}</span>
        </li>
      ))}
    </ul>
  );
}
