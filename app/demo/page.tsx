"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LogoIcon } from "@/components/Logo";
import { useLanguage } from "@/components/LanguageProvider";
import { AnalyzingSteps, ApplicationList, RankingBars, type Attempt } from "@/components/AnalysisCards";
import {
  TERM_MONTHS,
  monthlyInstallment,
  rankPlatforms,
  simulateDecision,
  type JobType,
  type Product,
  type Profile,
  type RankedPlatform,
} from "@/lib/scoring";
import { saveDemoApplication } from "@/lib/storage";
import { formatCOP, formatSeconds, parseMoney } from "@/lib/format";
import type { TranslationKey } from "@/lib/translations";

// ---------------------------------------------------------------------------
// Chat script: the questions are asked one by one, in this order.
// ---------------------------------------------------------------------------
type Step = "name" | "id" | "age" | "job" | "income" | "product" | "value" | "down" | "credits";
type Phase = Step | "consent" | "analyzing" | "applying" | "done" | "declined";

const STEPS: Step[] = ["name", "id", "age", "job", "income", "product", "value", "down", "credits"];

const QUESTION: Record<Step, TranslationKey> = {
  name: "bot.askName",
  id: "bot.askId",
  age: "bot.askAge",
  job: "bot.askJob",
  income: "bot.askIncome",
  product: "bot.askProduct",
  value: "bot.askValue",
  down: "bot.askDown",
  credits: "bot.askCredits",
};

// Steps answered with buttons instead of free text
const CHOICES: Partial<Record<Step, { value: string; label: TranslationKey }[]>> = {
  job: [
    { value: "employee", label: "opt.employee" },
    { value: "independent", label: "opt.independent" },
    { value: "retired", label: "opt.retired" },
  ],
  product: [
    { value: "motorcycle", label: "opt.motorcycle" },
    { value: "appliance", label: "opt.appliance" },
  ],
  credits: [
    { value: "no", label: "opt.no" },
    { value: "yes", label: "opt.yes" },
  ],
};

// Profiles used by the "Fill with sample data" button
const SAMPLE_PROFILES: Profile[] = [
  { name: "Valentina Ríos", idNumber: "1036987456", age: 29, jobType: "employee", income: 3_200_000, product: "motorcycle", productValue: 8_500_000, downPayment: 2_000_000, hasActiveCredits: false },
  { name: "Juan Camilo Ortiz", idNumber: "1152443210", age: 24, jobType: "independent", income: 2_100_000, product: "motorcycle", productValue: 11_900_000, downPayment: 800_000, hasActiveCredits: true },
  { name: "Gloria Arango", idNumber: "43215678", age: 63, jobType: "retired", income: 2_600_000, product: "appliance", productValue: 2_800_000, downPayment: 300_000, hasActiveCredits: false },
];

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------
type Params = Record<string, string | number>;
type Message =
  | { id: number; from: "bot"; kind: "text" | "error"; key: TranslationKey; params?: Params }
  | { id: number; from: "user"; kind: "text"; text: string }
  | { id: number; from: "user"; kind: "choice"; key: TranslationKey }
  | { id: number; from: "bot"; kind: "consent" | "analyzing" | "ranking" | "applying" };

type NewMessage = Message extends infer M ? (M extends Message ? Omit<M, "id"> : never) : never;
type ChatMessage = Message & { time: string };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function now() {
  return new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}

export default function DemoPage() {
  const { t } = useLanguage();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [phase, setPhase] = useState<Phase>("name");
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [ranking, setRanking] = useState<RankedPlatform[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  const nextId = useRef(1);
  const runRef = useRef(0); // changes on restart to cancel old animations
  const scrollRef = useRef<HTMLDivElement>(null);

  const add = useCallback((...msgs: NewMessage[]) => {
    setMessages((prev) => [...prev, ...msgs.map((m) => ({ ...m, id: nextId.current++, time: now() }) as ChatMessage)]);
  }, []);

  /** Bot writes a message after a short "typing..." pause. Returns false if the chat was restarted. */
  const botSay = useCallback(
    async (run: number, msg: NewMessage, delay = 650) => {
      setTyping(true);
      await sleep(delay);
      if (runRef.current !== run) return false;
      setTyping(false);
      add(msg);
      return true;
    },
    [add]
  );

  const start = useCallback(async () => {
    const run = ++runRef.current;
    nextId.current = 1;
    setMessages([]);
    setProfile({});
    setRanking([]);
    setAttempts([]);
    setInput("");
    setPhase("name");
    if (!(await botSay(run, { from: "bot", kind: "text", key: "bot.welcome" }, 400))) return;
    await botSay(run, { from: "bot", kind: "text", key: "bot.askName" });
  }, [botSay]);

  useEffect(() => {
    start();
    return () => {
      runRef.current++; // cancel on unmount
    };
  }, [start]);

  // Keep the chat scrolled to the last message
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, attempts]);

  // -------------------------------------------------------------------------
  // Validation: returns the parsed value or an error key
  // -------------------------------------------------------------------------
  function validate(step: Step, raw: string, current: Partial<Profile>): { patch?: Partial<Profile>; error?: TranslationKey } {
    const text = raw.trim();
    switch (step) {
      case "name": {
        const letters = text.replace(/[^\p{L}]/gu, "");
        if (letters.length < 2 || !/^[\p{L}\s'.-]+$/u.test(text)) return { error: "err.name" };
        return { patch: { name: text.replace(/\s+/g, " ") } };
      }
      case "id": {
        const id = text.replace(/\s/g, "");
        if (!/^\d{5,12}$/.test(id)) return { error: "err.id" };
        return { patch: { idNumber: id } };
      }
      case "age": {
        const age = Number(text);
        if (!/^\d+$/.test(text) || age < 18 || age > 99) return { error: "err.age" };
        return { patch: { age } };
      }
      case "job":
        if (!["employee", "independent", "retired"].includes(text)) return { error: "err.choice" };
        return { patch: { jobType: text as JobType } };
      case "income": {
        const income = parseMoney(text);
        if (!(income > 0)) return { error: "err.money" };
        return { patch: { income } };
      }
      case "product":
        if (!["motorcycle", "appliance"].includes(text)) return { error: "err.choice" };
        return { patch: { product: text as Product } };
      case "value": {
        const productValue = parseMoney(text);
        if (!(productValue > 0)) return { error: "err.money" };
        return { patch: { productValue } };
      }
      case "down": {
        const downPayment = parseMoney(text);
        if (Number.isNaN(downPayment)) return { error: "err.money" };
        if (downPayment < 0 || downPayment >= (current.productValue ?? 0)) return { error: "err.down" };
        return { patch: { downPayment } };
      }
      case "credits":
        if (!["yes", "no"].includes(text)) return { error: "err.choice" };
        return { patch: { hasActiveCredits: text === "yes" } };
    }
  }

  function questionParams(step: Step, p: Partial<Profile>): Params | undefined {
    if (step === "id") return { name: (p.name ?? "").split(" ")[0] };
    if (step === "value") return { product: p.product === "appliance" ? "opt.appliance" : "opt.motorcycle" };
    return undefined;
  }

  /** Handles one answer from the user (typed text or a button). */
  async function answer(raw: string, choiceLabel?: TranslationKey) {
    if (typing || !STEPS.includes(phase as Step)) return;
    const step = phase as Step;
    const run = runRef.current;

    add(choiceLabel ? { from: "user", kind: "choice", key: choiceLabel } : { from: "user", kind: "text", text: raw.trim() || "…" });
    setInput("");

    const { patch, error } = validate(step, raw, profile);
    if (error) {
      // Data incomplete or invalid: ask again, do not move forward
      await botSay(run, { from: "bot", kind: "error", key: error });
      return;
    }

    const updated = { ...profile, ...patch };
    setProfile(updated);

    const nextStep = STEPS[STEPS.indexOf(step) + 1];
    if (nextStep) {
      setPhase(nextStep);
      await botSay(run, { from: "bot", kind: "text", key: QUESTION[nextStep], params: questionParams(nextStep, updated) });
    } else {
      setPhase("consent");
      await botSay(run, { from: "bot", kind: "consent" });
    }
  }

  /** Fills the whole conversation with one of the sample profiles. */
  async function fillSample() {
    await start();
    const run = runRef.current;
    const p = SAMPLE_PROFILES[Math.floor(Math.random() * SAMPLE_PROFILES.length)];
    const answers: Record<Step, NewMessage> = {
      name: { from: "user", kind: "text", text: p.name },
      id: { from: "user", kind: "text", text: p.idNumber },
      age: { from: "user", kind: "text", text: String(p.age) },
      job: { from: "user", kind: "choice", key: `opt.${p.jobType}` as TranslationKey },
      income: { from: "user", kind: "text", text: formatCOP(p.income) },
      product: { from: "user", kind: "choice", key: `opt.${p.product}` as TranslationKey },
      value: { from: "user", kind: "text", text: formatCOP(p.productValue) },
      down: { from: "user", kind: "text", text: formatCOP(p.downPayment) },
      credits: { from: "user", kind: "choice", key: p.hasActiveCredits ? "opt.yes" : "opt.no" },
    };
    for (let i = 0; i < STEPS.length; i++) {
      if (runRef.current !== run) return;
      const step = STEPS[i];
      add(answers[step]);
      const next = STEPS[i + 1];
      if (next) {
        setPhase(next);
        if (!(await botSay(run, { from: "bot", kind: "text", key: QUESTION[next], params: questionParams(next, p) }, 180))) return;
      }
    }
    setProfile(p);
    setPhase("consent");
    await botSay(run, { from: "bot", kind: "consent" }, 300);
  }

  // -------------------------------------------------------------------------
  // Consent → AI analysis → one-by-one application
  // -------------------------------------------------------------------------
  async function decline() {
    const run = runRef.current;
    add({ from: "user", kind: "choice", key: "bot.consentDecline" });
    setPhase("declined");
    await botSay(run, { from: "bot", kind: "text", key: "bot.declined" });
  }

  async function accept() {
    const run = runRef.current;
    const p = profile as Profile;
    const startedAt = Date.now();
    add({ from: "user", kind: "choice", key: "bot.consentAccept" });
    setPhase("analyzing");

    // 1. AI analysis animation
    add({ from: "bot", kind: "analyzing" });
    await sleep(3200);
    if (runRef.current !== run) return;
    const ranked = rankPlatforms(p);
    setRanking(ranked);
    add({ from: "bot", kind: "text", key: "bot.rankingIntro" }, { from: "bot", kind: "ranking" });
    await sleep(2600);
    if (runRef.current !== run) return;

    // 2. Apply one platform at a time, highest probability first
    setPhase("applying");
    let list: Attempt[] = ranked.map((r) => ({ ...r, status: "waiting" }));
    setAttempts(list);
    add({ from: "bot", kind: "text", key: "bot.applyingIntro" }, { from: "bot", kind: "applying" });
    await sleep(900);

    let approvedBy: string | null = null;
    for (let i = 0; i < list.length; i++) {
      if (runRef.current !== run) return;
      list = list.map((a, j) => (j === i ? { ...a, status: "checking" } : a));
      setAttempts(list);
      await sleep(1600);
      if (runRef.current !== run) return;
      const approved = simulateDecision(list[i].probability);
      list = list.map((a, j) => (j === i ? { ...a, status: approved ? "approved" : "rejected" } : a));
      if (approved) {
        approvedBy = list[i].name;
        list = list.map((a) => (a.status === "waiting" ? { ...a, status: "skipped" } : a));
      }
      setAttempts(list);
      if (approved) break;
      await sleep(400);
    }

    // 3. Final result + save it for the dealer dashboard
    const timeSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const firstName = p.name.split(" ")[0];
    setPhase("done");
    if (approvedBy) {
      await botSay(run, {
        from: "bot",
        kind: "text",
        key: "bot.approved",
        params: {
          name: firstName,
          platform: approvedBy,
          installment: formatCOP(monthlyInstallment(p)),
          months: TERM_MONTHS,
          time: formatSeconds(timeSeconds),
        },
      });
    } else {
      await botSay(run, { from: "bot", kind: "text", key: "bot.allRejected", params: { name: firstName, time: formatSeconds(timeSeconds) } });
    }
    if (runRef.current !== run) return;
    await botSay(run, { from: "bot", kind: "text", key: "bot.scoreTip" }, 900);

    saveDemoApplication({
      id: `d${Date.now()}`,
      date: new Date().toISOString(),
      customer: p.name,
      product: p.product,
      value: p.productValue,
      status: approvedBy ? "approved" : "rejected",
      platform: approvedBy,
      timeSeconds,
    });
  }

  // -------------------------------------------------------------------------
  // Rendering helpers
  // -------------------------------------------------------------------------
  function renderParams(params?: Params) {
    if (!params) return undefined;
    const out: Params = {};
    for (const [k, v] of Object.entries(params)) {
      out[k] = typeof v === "string" && v.startsWith("opt.") ? t(v as TranslationKey).toLowerCase() : v;
    }
    return out;
  }

  function renderBubbleContent(m: Message) {
    if (m.from === "user") return m.kind === "choice" ? t(m.key) : m.text;
    switch (m.kind) {
      case "text":
        return t(m.key, renderParams(m.params));
      case "error":
        return <span className="text-rose-700">⚠️ {t(m.key)}</span>;
      case "consent":
        return (
          <div>
            <p>🔒 {t("bot.consent")}</p>
            {phase === "consent" && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={accept} className="rounded-lg bg-mint py-2 font-semibold text-navy hover:bg-mint-dark hover:text-white">
                  {t("bot.consentAccept")}
                </button>
                <button onClick={decline} className="rounded-lg border border-navy/20 bg-white py-2 font-semibold text-navy hover:bg-navy/5">
                  {t("bot.consentDecline")}
                </button>
              </div>
            )}
          </div>
        );
      case "analyzing":
        return <AnalyzingSteps />;
      case "ranking":
        return <RankingBars ranking={ranking} />;
      case "applying":
        return <ApplicationList attempts={attempts} />;
    }
  }

  const currentChoices = STEPS.includes(phase as Step) ? CHOICES[phase as Step] : undefined;
  const textEnabled = STEPS.includes(phase as Step) && !currentChoices && !typing;
  const isWide = (m: Message) => m.from === "bot" && ["consent", "analyzing", "ranking", "applying"].includes(m.kind);

  const profileRows: { label: TranslationKey; value?: string }[] = [
    { label: "field.name", value: profile.name },
    { label: "field.id", value: profile.idNumber },
    { label: "field.age", value: profile.age?.toString() },
    { label: "field.job", value: profile.jobType && t(`opt.${profile.jobType}` as TranslationKey) },
    { label: "field.income", value: profile.income !== undefined ? formatCOP(profile.income) : undefined },
    { label: "field.product", value: profile.product && t(`opt.${profile.product}` as TranslationKey) },
    { label: "field.value", value: profile.productValue !== undefined ? formatCOP(profile.productValue) : undefined },
    { label: "field.down", value: profile.downPayment !== undefined ? formatCOP(profile.downPayment) : undefined },
    { label: "field.credits", value: profile.hasActiveCredits === undefined ? undefined : t(profile.hasActiveCredits ? "opt.yes" : "opt.no") },
  ];
  const complete = phase !== "consent" && !STEPS.includes(phase as Step) && profile.productValue !== undefined;

  return (
    <div className="mx-auto max-w-7xl px-0 py-0 sm:px-4 sm:py-8">
      <div className="hidden px-4 sm:block sm:px-0">
        <h1 className="text-3xl font-bold">{t("demo.title")}</h1>
        <p className="mt-1 text-navy/70">{t("demo.subtitle")}</p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2 px-3 py-3 sm:mt-4 sm:px-0">
        <button
          onClick={fillSample}
          className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white shadow hover:bg-navy-light"
        >
          ⚡ {t("demo.fillSample")}
        </button>
        <button onClick={start} className="rounded-xl border border-navy/20 bg-white px-4 py-2 text-sm font-semibold hover:bg-navy/5">
          ↺ {t("demo.restart")}
        </button>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* Phone */}
        <div className="mx-auto w-full sm:w-[400px] lg:mx-0 lg:w-[430px] lg:shrink-0">
          <div className="flex h-[calc(100dvh-215px)] min-h-[480px] flex-col overflow-hidden bg-white sm:h-[min(780px,calc(100dvh-140px))] sm:min-h-[600px] sm:rounded-[2.5rem] sm:border-[10px] sm:border-navy sm:shadow-2xl">
            {/* WhatsApp-like top bar */}
            <div className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white">
                <LogoIcon className="h-7 w-7" />
              </div>
              <div className="leading-tight">
                <p className="font-display font-semibold">CreditPilot AI</p>
                <p className="text-xs text-mint">{typing ? "…" : t("demo.online")}</p>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="chat-bg flex-1 space-y-2 overflow-y-auto px-3 py-4 text-[15px]">
              {messages.map((m) => (
                <div key={m.id} className={`pop flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`relative rounded-xl px-3 py-2 shadow-sm ${
                      m.from === "user" ? "rounded-tr-none bg-bubble" : "rounded-tl-none bg-white"
                    } ${isWide(m) ? "w-[88%]" : "max-w-[82%]"}`}
                  >
                    <div className="whitespace-pre-line text-navy">{renderBubbleContent(m)}</div>
                    <div className="mt-0.5 text-right text-[10px] text-navy/40">
                      {m.time} {m.from === "user" && <span className="text-sky-500">✓✓</span>}
                    </div>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="flex gap-1 rounded-xl rounded-tl-none bg-white px-4 py-3 shadow-sm">
                    <span className="dot h-2 w-2 rounded-full bg-navy/50" />
                    <span className="dot h-2 w-2 rounded-full bg-navy/50" />
                    <span className="dot h-2 w-2 rounded-full bg-navy/50" />
                  </div>
                </div>
              )}
              {/* Quick reply buttons */}
              {currentChoices && !typing && (
                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  {currentChoices.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => answer(c.value, c.label)}
                      className="rounded-full border border-mint bg-white px-4 py-1.5 text-sm font-semibold text-mint-dark shadow-sm hover:bg-mint hover:text-navy"
                    >
                      {t(c.label)}
                    </button>
                  ))}
                </div>
              )}
              {(phase === "done" || phase === "declined") && !typing && (
                <div className="flex justify-center pt-2">
                  <button onClick={start} className="rounded-full bg-navy px-4 py-1.5 text-sm font-semibold text-white">
                    ↺ {t("demo.restart")}
                  </button>
                </div>
              )}
            </div>

            {/* Input bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (textEnabled) answer(input);
              }}
              className="flex items-center gap-2 bg-[#f0f2f5] px-2 py-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!textEnabled}
                inputMode={["id", "age", "income", "value", "down"].includes(phase) ? "numeric" : "text"}
                placeholder={currentChoices ? t("demo.chooseOption") : t("demo.placeholder")}
                className="flex-1 rounded-full bg-white px-4 py-2.5 text-[15px] outline-none ring-mint focus:ring-2 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!textEnabled}
                aria-label={t("demo.send")}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-mint text-navy disabled:opacity-40"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a.993.993 0 00-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z" />
                </svg>
              </button>
            </form>
          </div>
        </div>

        {/* Side panel: bigger view for the projector (large screens only) */}
        <aside className="hidden flex-1 space-y-5 lg:block">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
            <h2 className="text-xl font-semibold">{t("panel.profile")}</h2>
            {profile.name === undefined ? (
              <p className="mt-2 text-navy/60">{t("panel.empty")}</p>
            ) : (
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 xl:grid-cols-3">
                {profileRows.map((r) => (
                  <div key={r.label}>
                    <dt className="text-xs uppercase tracking-wide text-navy/50">{t(r.label)}</dt>
                    <dd className="font-semibold">{r.value ?? "—"}</dd>
                  </div>
                ))}
                {complete && (
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-navy/50">{t("panel.installment")}</dt>
                    <dd className="font-semibold text-mint-dark">
                      {formatCOP(monthlyInstallment(profile as Profile))} × {TERM_MONTHS}
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>

          {ranking.length > 0 && (
            <div className="grid gap-5 xl:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
                <h2 className="mb-4 text-xl font-semibold">{t("panel.ranking")}</h2>
                <RankingBars ranking={ranking} large />
              </div>
              {attempts.length > 0 && (
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
                  <h2 className="mb-4 text-xl font-semibold">{t("panel.application")}</h2>
                  <ApplicationList attempts={attempts} large />
                </div>
              )}
            </div>
          )}

          <div className="rounded-2xl bg-navy p-6 text-white">
            <h2 className="text-lg font-semibold text-mint">{t("panel.formula")}</h2>
            <p className="mt-2 text-white/80">{t("panel.formulaText")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
