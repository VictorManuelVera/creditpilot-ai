"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  SAMPLE_APPLICATIONS,
  clearDemoApplications,
  loadDemoApplications,
  type Application,
} from "@/lib/storage";
import { formatCOP, formatSeconds } from "@/lib/format";
import type { TranslationKey } from "@/lib/translations";

export default function DashboardPage() {
  const { t, lang } = useLanguage();
  const [demoApps, setDemoApps] = useState<Application[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    setDemoApps(loadDemoApplications());
  }, []);

  const apps = [...demoApps, ...SAMPLE_APPLICATIONS].sort((a, b) => b.date.localeCompare(a.date));
  const approved = apps.filter((a) => a.status === "approved").length;
  const approvalRate = apps.length ? Math.round((approved / apps.length) * 100) : 0;
  const avgTime = apps.length ? Math.round(apps.reduce((sum, a) => sum + a.timeSeconds, 0) / apps.length) : 0;

  function handleClear() {
    clearDemoApplications();
    setDemoApps([]);
    setConfirming(false);
    setCleared(true);
    setTimeout(() => setCleared(false), 2500);
  }

  const dateFormat = new Intl.DateTimeFormat(lang === "es" ? "es-CO" : "en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const cards = [
    { label: t("dash.approvalRate"), value: `${approvalRate}%`, icon: "✅" },
    { label: t("dash.avgTime"), value: formatSeconds(avgTime), icon: "⏱️" },
    { label: t("dash.count"), value: String(apps.length), icon: "📄" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">{t("dash.title")}</h1>
          <p className="mt-1 text-navy/70">{t("dash.subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/demo" className="rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-navy hover:bg-mint-dark hover:text-white">
            + {t("dash.newApp")}
          </Link>
          {confirming ? (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-1.5 text-sm ring-1 ring-rose-200">
              <span>{t("dash.confirmClear")}</span>
              <button onClick={handleClear} className="rounded-lg bg-rose-600 px-3 py-1 font-semibold text-white">
                {t("dash.yes")}
              </button>
              <button onClick={() => setConfirming(false)} className="rounded-lg px-2 py-1 font-semibold">
                {t("dash.cancel")}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
            >
              🗑️ {t("dash.clear")}
            </button>
          )}
        </div>
      </div>
      {cleared && <p className="mt-3 text-sm font-medium text-mint-dark">{t("dash.cleared")}</p>}

      {/* Summary cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
            <p className="text-sm font-medium text-navy/60">
              {c.icon} {c.label}
            </p>
            <p className="mt-2 font-display text-4xl font-bold text-navy">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Applications table */}
      <div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-navy/5">
        <table className="w-full min-w-[760px] text-left text-sm lg:text-base">
          <thead className="bg-navy text-white">
            <tr>
              {(["date", "customer", "product", "value", "status", "platform", "time"] as const).map((col) => (
                <th key={col} className="px-4 py-3 font-semibold">
                  {t(`dash.table.${col}` as TranslationKey)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.id} className={`border-t border-navy/5 ${a.sample ? "" : "bg-mint/5"}`}>
                <td className="whitespace-nowrap px-4 py-3 text-navy/70">{dateFormat.format(new Date(a.date))}</td>
                <td className="px-4 py-3 font-medium">
                  {a.customer}{" "}
                  <span
                    className={`ml-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                      a.sample ? "bg-navy/5 text-navy/50" : "bg-mint/20 text-mint-dark"
                    }`}
                  >
                    {a.sample ? t("dash.sample") : t("dash.demoTag")}
                  </span>
                </td>
                <td className="px-4 py-3">{t(`opt.${a.product}` as TranslationKey)}</td>
                <td className="whitespace-nowrap px-4 py-3">{formatCOP(a.value)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      a.status === "approved" ? "bg-mint/20 text-mint-dark" : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {t(a.status === "approved" ? "status.approved" : "status.rejected")}
                  </span>
                </td>
                <td className="px-4 py-3">{a.platform ?? "—"}</td>
                <td className="whitespace-nowrap px-4 py-3">{formatSeconds(a.timeSeconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-navy/50">{t("dash.note")}</p>
    </div>
  );
}
