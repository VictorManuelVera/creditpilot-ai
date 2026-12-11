"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ChartBarIcon,
  CheckCircleIcon,
  FilesIcon,
  PlusIcon,
  TimerIcon,
  TrashIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useLanguage } from "@/components/LanguageProvider";
import { Reveal } from "@/components/Reveal";
import {
  SAMPLE_APPLICATIONS,
  clearDemoApplications,
  loadDemoApplications,
  type Application,
} from "@/lib/storage";
import { PLATFORMS } from "@/lib/scoring";
import { formatCOP, formatSeconds } from "@/lib/format";
import type { TranslationKey } from "@/lib/translations";

export default function DashboardPage() {
  const { t, lang } = useLanguage();
  const [demoApps, setDemoApps] = useState<Application[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDemoApps(loadDemoApplications());
    setReady(true);
  }, []);

  const apps = [...demoApps, ...SAMPLE_APPLICATIONS].sort((a, b) => b.date.localeCompare(a.date));
  const approved = apps.filter((a) => a.status === "approved").length;
  const approvalRate = apps.length ? Math.round((approved / apps.length) * 100) : 0;
  const avgTime = apps.length ? Math.round(apps.reduce((sum, a) => sum + a.timeSeconds, 0) / apps.length) : 0;

  const byPlatform = PLATFORMS.map((p) => ({
    name: p.name,
    count: apps.filter((a) => a.platform === p.name).length,
  })).sort((a, b) => b.count - a.count);
  const maxCount = Math.max(1, ...byPlatform.map((p) => p.count));

  function handleClear() {
    clearDemoApplications();
    setDemoApps([]);
    setConfirming(false);
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  }

  const dateFormat = new Intl.DateTimeFormat(lang === "es" ? "es-CO" : "en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const cards = [
    { label: t("dash.approvalRate"), value: `${approvalRate}%`, hint: t("dash.approvedOf", { approved, total: apps.length }), icon: CheckCircleIcon },
    { label: t("dash.avgTime"), value: formatSeconds(avgTime), hint: t("dash.perApplication"), icon: TimerIcon },
    { label: t("dash.count"), value: String(apps.length), hint: t("dash.inDemo", { count: demoApps.length }), icon: FilesIcon },
  ];

  return (
    <>
      {/* Header band with KPIs */}
      <section className="grid-dark pb-16 pt-32 text-white sm:pt-40">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="heading-4 text-hero-dark sm:heading-2">{t("dash.title")}</h1>
              <p className="title-2 text-white/70">{t("dash.subtitle")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/demo" className="btn bg-mint px-4 py-2 button-md text-navy shadow-lg shadow-mint/30 hover:bg-white">
                <PlusIcon size={20} weight="bold" aria-hidden />
                {t("dash.newApp")}
              </Link>
              {confirming ? (
                <div className="pop flex flex-wrap items-center gap-2 rounded-xl bg-rose-500/15 p-2 body-5 ring-1 ring-rose-300/40">
                  <span className="px-2">{t("dash.confirmClear")}</span>
                  <button onClick={handleClear} className="btn rounded-lg bg-rose-500 px-3 py-2 button-sm text-white hover:bg-rose-600">
                    {t("dash.yes")}
                  </button>
                  <button onClick={() => setConfirming(false)} className="btn rounded-lg px-3 py-2 button-sm text-white/80 hover:text-white">
                    {t("dash.cancel")}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirming(true)}
                  className="btn bg-white/10 px-4 py-2 button-md text-white ring-1 ring-white/20 hover:bg-rose-500/20 hover:ring-rose-300/40"
                >
                  <TrashIcon size={20} weight="bold" aria-hidden />
                  {t("dash.clear")}
                </button>
              )}
            </div>
          </div>
          {cleared && (
            <p className="pop flex items-center gap-2 body-5 text-mint" role="status">
              <CheckCircleIcon size={20} weight="fill" aria-hidden />
              {t("dash.cleared")}
            </p>
          )}

          <div className="grid gap-6 sm:grid-cols-3">
            {cards.map(({ label, value, hint, icon: Icon }, i) => (
              <Reveal key={label} delay={i * 120} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
                <div className="flex items-center justify-between">
                  <p className="title-4 text-white/60">{label}</p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint/15 text-mint">
                    <Icon size={20} weight="bold" aria-hidden />
                  </span>
                </div>
                {ready ? (
                  <p className="mt-4 heading-2 text-white">{value}</p>
                ) : (
                  <div className="skeleton mt-4 h-12 w-24 rounded-xl bg-white/10" />
                )}
                <p className="mt-2 caption-4 text-white/50">{hint}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-12">
        {/* Approvals by platform */}
        <Reveal className="rounded-3xl bg-white p-6 ring-1 ring-navy/10">
          <h2 className="flex items-center gap-2 heading-6">
            <ChartBarIcon size={24} weight="bold" className="text-mint-dark" aria-hidden />
            {t("dash.byPlatform")}
          </h2>
          <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {byPlatform.map((p) => (
              <li key={p.name}>
                <div className="flex justify-between body-5">
                  <span>{p.name}</span>
                  <span className="body-4">{p.count}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-navy/10">
                  <div className="bar-fill h-full w-full rounded-full bg-mint" style={{ transform: `scaleX(${p.count / maxCount})` }} />
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Applications table */}
        <Reveal delay={120} className="overflow-hidden rounded-3xl bg-white ring-1 ring-navy/10">
          <h2 className="px-6 pt-6 heading-6">{t("dash.table.title")}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="caption-3 uppercase tracking-wide text-navy/50">
                  {(["date", "customer", "product", "value", "status", "platform", "time"] as const).map((col) => (
                    <th key={col} scope="col" className="px-4 py-3 first:pl-6 last:pr-6">
                      {t(`dash.table.${col}` as TranslationKey)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="body-6">
                {apps.map((a) => (
                  <tr key={a.id} className={`border-t border-navy/5 transition-colors duration-300 hover:bg-paper ${a.sample ? "" : "bg-mint/5"}`}>
                    <td className="whitespace-nowrap px-4 py-3 pl-6 text-navy/60">{dateFormat.format(new Date(a.date))}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="body-5">{a.customer}</span>{" "}
                      <span
                        className={`ml-1 rounded px-2 py-0.5 caption-3 uppercase ${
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
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 caption-3 ${
                          a.status === "approved" ? "bg-mint/20 text-mint-dark" : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {a.status === "approved" ? (
                          <CheckCircleIcon size={14} weight="fill" aria-hidden />
                        ) : (
                          <XCircleIcon size={14} weight="fill" aria-hidden />
                        )}
                        {t(a.status === "approved" ? "status.approved" : "status.rejected")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {a.platform ??
                        (a.reasons?.length ? (
                          <span className="caption-4 text-rose-700">
                            {a.reasons.map((r) => t(`reason.${r}` as TranslationKey)).join("; ")}
                          </span>
                        ) : (
                          "—"
                        ))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 pr-6">{formatSeconds(a.timeSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
        <p className="caption-5 text-navy/50">{t("dash.note")}</p>
      </section>
    </>
  );
}
