"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowCounterClockwiseIcon,
  ChartBarIcon,
  ChatCircleDotsIcon,
  ChecksIcon,
  FunctionIcon,
  LightningIcon,
  ListChecksIcon,
  LockKeyIcon,
  PaperPlaneRightIcon,
  SealCheckIcon,
  ShieldCheckIcon,
  SparkleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { LogoIcon } from "@/components/Logo";
import { useLanguage } from "@/components/LanguageProvider";
import { AnalyzingSteps, ApplicationList, RankingBars, RulesList, type Attempt } from "@/components/AnalysisCards";
import { checkRules, type RuleResult } from "@/lib/rules";
import {
  TERM_OPTIONS,
  paymentCapacity,
  shortestWorkingTerm,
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
type Step =
  | "name" | "id" | "age" | "job" | "income" | "expenses" | "product" | "value" | "down" | "term"
  | "credits" | "creditsCount" | "creditsPayment" | "overdue";
type Phase = Step | "consent" | "analyzing" | "applying" | "done" | "declined";

const STEPS: Step[] = [
  "name", "id", "age", "job", "income", "expenses", "product", "value", "down", "term",
  "credits", "creditsCount", "creditsPayment", "overdue",
];
// These three are asked only when the customer has active credits
const CREDIT_DETAIL_STEPS: Step[] = ["creditsCount", "creditsPayment", "overdue"];

/** Next question, or null when it's time for the data authorization. */
function nextStep(step: Step, p: Partial<Profile>): Step | null {
  const next = STEPS[STEPS.indexOf(step) + 1];
  if (!next) return null;
  if (CREDIT_DETAIL_STEPS.includes(next) && !p.hasActiveCredits) return null;
  return next;
}

const QUESTION: Record<Step, TranslationKey> = {
  name: "bot.askName",
  id: "bot.askId",
  age: "bot.askAge",
  job: "bot.askJob",
  income: "bot.askIncome",
  expenses: "bot.askExpenses",
  term: "bot.askTerm",
  product: "bot.askProduct",
  value: "bot.askValue",
  down: "bot.askDown",
  credits: "bot.askCredits",
  creditsCount: "bot.askCreditsCount",
  creditsPayment: "bot.askCreditsPayment",
  overdue: "bot.askOverdue",
};

// Steps answered with buttons instead of free text
const CHOICES: Partial<Record<Step, { value: string; label: TranslationKey }[]>> = {
  job: [
    { value: "employee", label: "opt.employee" },
    { value: "independent", label: "opt.independent" },
    { value: "retired", label: "opt.retired" },
  ],
  term: TERM_OPTIONS.map((m) => ({ value: String(m), label: `opt.term${m}` as TranslationKey })),
  product: [
    { value: "motorcycle", label: "opt.motorcycle" },
    { value: "appliance", label: "opt.appliance" },
  ],
  credits: [
    { value: "no", label: "opt.no" },
    { value: "yes", label: "opt.yes" },
  ],
  overdue: [
    { value: "no", label: "opt.no" },
    { value: "yes", label: "opt.yes" },
  ],
};

// Profiles used by the "Fill with sample data" button. They come out in this
// order, so the presenter knows what to expect: likely approval, risky profile,
// appliance for a retiree, and a profile that breaks the basic requirements.
const SAMPLE_PROFILES: Profile[] = [
  { name: "Valentina Ríos", idNumber: "1036987456", age: 29, jobType: "employee", income: 3_200_000, monthlyExpenses: 1_400_000, product: "motorcycle", productValue: 8_500_000, downPayment: 2_000_000, termMonths: 24, hasActiveCredits: false, activeCreditsCount: 0, activeCreditsPayment: 0, hasOverdueCredits: false },
  { name: "Juan Camilo Ortiz", idNumber: "1152443210", age: 24, jobType: "independent", income: 2_100_000, monthlyExpenses: 1_100_000, product: "motorcycle", productValue: 11_900_000, downPayment: 1_300_000, termMonths: 32, hasActiveCredits: true, activeCreditsCount: 1, activeCreditsPayment: 180_000, hasOverdueCredits: false },
  { name: "Gloria Arango", idNumber: "43215678", age: 63, jobType: "retired", income: 2_600_000, monthlyExpenses: 1_200_000, product: "appliance", productValue: 2_800_000, downPayment: 0, termMonths: 12, hasActiveCredits: false, activeCreditsCount: 0, activeCreditsPayment: 0, hasOverdueCredits: false },
  { name: "Carlos Andrés Muñoz", idNumber: "79845120", age: 45, jobType: "independent", income: 1_800_000, monthlyExpenses: 1_250_000, product: "motorcycle", productValue: 14_500_000, downPayment: 0, termMonths: 24, hasActiveCredits: true, activeCreditsCount: 2, activeCreditsPayment: 420_000, hasOverdueCredits: true },
];

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------
type Params = Record<string, string | number>;
type Message =
  | { id: number; from: "bot"; kind: "text" | "error"; key: TranslationKey; params?: Params }
  | { id: number; from: "user"; kind: "text"; text: string }
  | { id: number; from: "user"; kind: "choice"; key: TranslationKey }
  | { id: number; from: "bot"; kind: "consent" | "analyzing" | "rules" | "ranking" | "applying" };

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
  const [rules, setRules] = useState<RuleResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasTyped = useRef(false); // only refocus the input after the user started typing
  const sampleIndex = useRef(0);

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
    setRules([]);
    setInput("");
    setPhase("name");
    if (!(await botSay(run, { from: "bot", kind: "text", key: "bot.welcome" }, 400))) return run;
    await botSay(run, { from: "bot", kind: "text", key: "bot.askName" });
    return run;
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
      case "expenses": {
        const monthlyExpenses = parseMoney(text);
        if (Number.isNaN(monthlyExpenses)) return { error: "err.money" };
        return { patch: { monthlyExpenses } };
      }
      case "term": {
        const termMonths = Number(text);
        if (!TERM_OPTIONS.includes(termMonths)) return { error: "err.choice" };
        return { patch: { termMonths } };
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
        return text === "yes"
          ? { patch: { hasActiveCredits: true } }
          : { patch: { hasActiveCredits: false, activeCreditsCount: 0, activeCreditsPayment: 0, hasOverdueCredits: false } };
      case "creditsCount": {
        const count = Number(text);
        if (!/^\d+$/.test(text) || count < 1 || count > 20) return { error: "err.count" };
        return { patch: { activeCreditsCount: count } };
      }
      case "creditsPayment": {
        const payment = parseMoney(text);
        if (Number.isNaN(payment)) return { error: "err.money" };
        return { patch: { activeCreditsPayment: payment } };
      }
      case "overdue":
        if (!["yes", "no"].includes(text)) return { error: "err.choice" };
        return { patch: { hasOverdueCredits: text === "yes" } };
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

    const next = nextStep(step, updated);
    if (next) {
      setPhase(next);
      await botSay(run, { from: "bot", kind: "text", key: QUESTION[next], params: questionParams(next, updated) });
    } else {
      setPhase("consent");
      await botSay(run, { from: "bot", kind: "consent" });
    }
  }

  /** Fills the whole conversation with one of the sample profiles. */
  async function fillSample() {
    const p = SAMPLE_PROFILES[sampleIndex.current % SAMPLE_PROFILES.length];
    sampleIndex.current++;
    const run = await start();
    if (runRef.current !== run) return; // another click restarted the chat
    const answers: Record<Step, NewMessage> = {
      name: { from: "user", kind: "text", text: p.name },
      id: { from: "user", kind: "text", text: p.idNumber },
      age: { from: "user", kind: "text", text: String(p.age) },
      job: { from: "user", kind: "choice", key: `opt.${p.jobType}` as TranslationKey },
      income: { from: "user", kind: "text", text: formatCOP(p.income) },
      expenses: { from: "user", kind: "text", text: formatCOP(p.monthlyExpenses) },
      term: { from: "user", kind: "choice", key: `opt.term${p.termMonths}` as TranslationKey },
      product: { from: "user", kind: "choice", key: `opt.${p.product}` as TranslationKey },
      value: { from: "user", kind: "text", text: formatCOP(p.productValue) },
      down: { from: "user", kind: "text", text: formatCOP(p.downPayment) },
      credits: { from: "user", kind: "choice", key: p.hasActiveCredits ? "opt.yes" : "opt.no" },
      creditsCount: { from: "user", kind: "text", text: String(p.activeCreditsCount) },
      creditsPayment: { from: "user", kind: "text", text: formatCOP(p.activeCreditsPayment) },
      overdue: { from: "user", kind: "choice", key: p.hasOverdueCredits ? "opt.yes" : "opt.no" },
    };
    let step: Step | null = "name";
    while (step) {
      if (runRef.current !== run) return;
      add(answers[step]);
      const next = nextStep(step, p);
      step = next;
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

    // 2. Basic requirements for ALL platforms. If one fails, nobody is consulted.
    const ruleResults = checkRules(p);
    setRules(ruleResults);
    add({ from: "bot", kind: "rules" });
    await sleep(1800);
    if (runRef.current !== run) return;
    const failed = ruleResults.filter((r) => !r.passed);
    if (failed.length > 0) {
      const timeSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      setPhase("done");
      await botSay(run, {
        from: "bot",
        kind: "text",
        key: "bot.rulesRejected",
        params: {
          name: p.name.split(" ")[0],
          reasons: failed.map((r) => `reason.${r.id}`).join("|"),
          time: formatSeconds(timeSeconds),
        },
      });
      // Explain how much down payment is needed and which term would work
      if (failed.some((r) => r.id === "downPayment") && runRef.current === run) {
        const cap = paymentCapacity(p);
        const suggested = shortestWorkingTerm(p);
        await botSay(
          run,
          suggested
            ? {
                from: "bot",
                kind: "text",
                key: "bot.downAdvice",
                params: { maxInstallment: formatCOP(cap.maxInstallment), months: p.termMonths, minDown: formatCOP(cap.minDownPayment), suggested },
              }
            : {
                from: "bot",
                kind: "text",
                key: "bot.downAdviceNoTerm",
                params: {
                  maxInstallment: formatCOP(cap.maxInstallment),
                  months: p.termMonths,
                  minDown: formatCOP(cap.minDownPayment),
                  minDown64: formatCOP(paymentCapacity(p, 64).minDownPayment),
                },
              },
          900
        );
      }
      saveDemoApplication({
        id: `d${Date.now()}`,
        date: new Date().toISOString(),
        customer: p.name,
        product: p.product,
        value: p.productValue,
        status: "rejected",
        platform: null,
        timeSeconds,
        reasons: failed.map((r) => r.id),
      });
      return;
    }

    // 3. Ranking of the 6 platforms
    const ranked = rankPlatforms(p);
    setRanking(ranked);
    add({ from: "bot", kind: "text", key: "bot.rankingIntro" }, { from: "bot", kind: "ranking" });
    await sleep(2600);
    if (runRef.current !== run) return;

    // 4. Apply one platform at a time, highest probability first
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

    // 5. Final result + save it for the dealer dashboard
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
          months: p.termMonths,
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
      if (typeof v === "string" && v.startsWith("opt.")) out[k] = t(v as TranslationKey).toLowerCase();
      else if (typeof v === "string" && v.startsWith("reason.")) out[k] = v.split("|").map((r) => t(r as TranslationKey)).join("; ");
      else out[k] = v;
    }
    return out;
  }

  function renderBubbleContent(m: Message) {
    if (m.from === "user") return m.kind === "choice" ? t(m.key) : m.text;
    switch (m.kind) {
      case "text":
        if (m.key === "bot.approved")
          return (
            <span className="flex gap-2">
              <SealCheckIcon size={24} weight="fill" className="shrink-0 text-mint" aria-hidden />
              <span>{t(m.key, renderParams(m.params))}</span>
            </span>
          );
        if (m.key === "bot.scoreTip")
          return (
            <span className="flex gap-2">
              <ShieldCheckIcon size={24} weight="fill" className="shrink-0 text-navy" aria-hidden />
              <span>{t(m.key)}</span>
            </span>
          );
        return t(m.key, renderParams(m.params));
      case "error":
        return (
          <span className="flex gap-2 text-rose-700">
            <WarningCircleIcon size={20} weight="fill" className="shrink-0" aria-hidden />
            <span>{t(m.key)}</span>
          </span>
        );
      case "consent":
        return (
          <div>
            <p className="flex gap-2">
              <LockKeyIcon size={20} weight="fill" className="shrink-0 text-navy" aria-hidden />
              <span>{t("bot.consent")}</span>
            </p>
            {phase === "consent" && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={accept} className="btn rounded-lg bg-mint py-2 button-sm text-navy hover:bg-mint-dark hover:text-white">
                  {t("bot.consentAccept")}
                </button>
                <button onClick={decline} className="btn rounded-lg bg-white py-2 button-sm text-navy ring-1 ring-navy/20 hover:bg-navy/5">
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
      case "rules":
        return <RulesList rules={rules} />;
      case "applying":
        return <ApplicationList attempts={attempts} />;
    }
  }

  const currentChoices = STEPS.includes(phase as Step) ? CHOICES[phase as Step] : undefined;
  // The input stays enabled while the bot is typing so the phone keyboard
  // does not close after every message; sending waits until the bot is done.
  const inputOpen = STEPS.includes(phase as Step) && !currentChoices;
  const textEnabled = inputOpen && !typing;

  // Give the focus back to the text box when the bot is ready for the next answer
  useEffect(() => {
    if (inputOpen && !typing && hasTyped.current) inputRef.current?.focus({ preventScroll: true });
  }, [inputOpen, typing, phase]);

  const isWide = (m: Message) => m.from === "bot" && ["consent", "analyzing", "rules", "ranking", "applying"].includes(m.kind);

  const profileRows: { label: TranslationKey; value?: string }[] = [
    { label: "field.name", value: profile.name },
    { label: "field.id", value: profile.idNumber },
    { label: "field.age", value: profile.age?.toString() },
    { label: "field.job", value: profile.jobType && t(`opt.${profile.jobType}` as TranslationKey) },
    { label: "field.income", value: profile.income !== undefined ? formatCOP(profile.income) : undefined },
    { label: "field.expenses", value: profile.monthlyExpenses !== undefined ? formatCOP(profile.monthlyExpenses) : undefined },
    { label: "field.product", value: profile.product && t(`opt.${profile.product}` as TranslationKey) },
    { label: "field.value", value: profile.productValue !== undefined ? formatCOP(profile.productValue) : undefined },
    { label: "field.down", value: profile.downPayment !== undefined ? formatCOP(profile.downPayment) : undefined },
    { label: "field.term", value: profile.termMonths !== undefined ? t(`opt.term${profile.termMonths}` as TranslationKey) : undefined },
    { label: "field.credits", value: profile.hasActiveCredits === undefined ? undefined : t(profile.hasActiveCredits ? "opt.yes" : "opt.no") },
    ...(profile.hasActiveCredits
      ? ([
          { label: "field.creditsCount", value: profile.activeCreditsCount?.toString() },
          { label: "field.creditsPayment", value: profile.activeCreditsPayment !== undefined ? formatCOP(profile.activeCreditsPayment) : undefined },
          { label: "field.overdue", value: profile.hasOverdueCredits === undefined ? undefined : t(profile.hasOverdueCredits ? "opt.yes" : "opt.no") },
        ] as { label: TranslationKey; value?: string }[])
      : []),
  ];
  const answered = profileRows.filter((r) => r.value !== undefined).length;
  const complete = answered === profileRows.length;

  // Which stage of the flow is active (for the stepper)
  const stages: { key: TranslationKey; icon: typeof ChatCircleDotsIcon }[] = [
    { key: "demo.stage.data", icon: ChatCircleDotsIcon },
    { key: "demo.stage.consent", icon: LockKeyIcon },
    { key: "demo.stage.analysis", icon: SparkleIcon },
    { key: "demo.stage.apply", icon: SealCheckIcon },
  ];
  const stageIndex = STEPS.includes(phase as Step)
    ? 0
    : phase === "consent" || phase === "declined"
      ? 1
      : phase === "analyzing"
        ? 2
        : 3;

  const card = "rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur";

  return (
    <section className="grid-dark min-h-screen pb-16 pt-28 text-white sm:pt-32">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:px-6 lg:flex-row lg:items-start">
        {/* Intro + controls: on top on small screens, in the right column on large screens */}
        <div className="flex flex-col gap-6 px-3 sm:px-0 lg:hidden">
          {renderIntro()}
        </div>

        {/* Phone */}
        <div className="relative mx-auto w-full sm:w-[400px] lg:sticky lg:top-28 lg:mx-0 lg:w-[420px] lg:shrink-0">
          <div className="glow absolute inset-12 hidden rounded-full bg-mint/30 blur-3xl sm:block" aria-hidden />
          <div className="relative flex h-[calc(100dvh-12rem)] min-h-[480px] flex-col overflow-hidden bg-white sm:h-[min(780px,calc(100dvh-9rem))] sm:min-h-[600px] sm:rounded-[2.5rem] sm:border-8 sm:border-navy-deep sm:shadow-2xl sm:shadow-black/50">
            {/* WhatsApp-like top bar */}
            <div className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white">
                <LogoIcon className="h-8 w-8" />
              </div>
              <div>
                <p className="title-3">CreditPilot AI</p>
                <p className="caption-5 text-mint">{typing ? `${t("demo.typing")}...` : t("demo.online")}</p>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="chat-bg flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-4" aria-live="polite">
              {messages.map((m) => (
                <div key={m.id} className={`pop flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`rounded-xl px-3 py-2 shadow-sm body-3 text-navy ${
                      m.from === "user" ? "rounded-tr-none bg-bubble" : "rounded-tl-none bg-white"
                    } ${m.kind === "text" && m.from === "bot" && m.key === "bot.approved" ? "ring-2 ring-mint" : ""} ${
                      m.kind === "text" && m.from === "bot" && m.key === "bot.rulesRejected" ? "ring-2 ring-rose-300" : ""
                    } ${
                      isWide(m) ? "w-[88%]" : "max-w-[82%]"
                    }`}
                  >
                    <div className="whitespace-pre-line">{renderBubbleContent(m)}</div>
                    <div className="mt-1 flex items-center justify-end gap-1 caption-5 text-navy/40">
                      {m.time}
                      {m.from === "user" && <ChecksIcon size={14} weight="bold" className="text-sky-500" aria-hidden />}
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
                      className="btn rounded-full bg-white px-4 py-2 button-sm text-mint-dark shadow-sm ring-1 ring-mint hover:bg-mint hover:text-navy"
                    >
                      {t(c.label)}
                    </button>
                  ))}
                </div>
              )}
              {(phase === "done" || phase === "declined") && !typing && (
                <div className="flex justify-center pt-2">
                  <button onClick={start} className="btn rounded-full bg-navy px-4 py-2 button-sm text-white hover:bg-navy-light">
                    <ArrowCounterClockwiseIcon size={16} weight="bold" aria-hidden />
                    {t("demo.restart")}
                  </button>
                </div>
              )}
            </div>

            {/* Input bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                hasTyped.current = true;
                if (textEnabled) answer(input);
              }}
              className="flex items-center gap-2 bg-[#f0f2f5] p-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                ref={inputRef}
                disabled={!inputOpen}
                aria-label={t("demo.placeholder")}
                inputMode={["id", "age", "income", "value", "down"].includes(phase) ? "numeric" : "text"}
                placeholder={currentChoices ? t("demo.chooseOption") : t("demo.placeholder")}
                className="min-w-0 flex-1 rounded-full bg-white px-4 py-2 body-3 text-navy outline-none ring-mint focus:ring-2 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!textEnabled}
                onMouseDown={(e) => e.preventDefault() /* keep the keyboard open */}
                aria-label={t("demo.send")}
                className="btn h-10 w-10 shrink-0 rounded-full bg-mint text-navy hover:bg-mint-dark hover:text-white"
              >
                <PaperPlaneRightIcon size={20} weight="fill" aria-hidden />
              </button>
            </form>
          </div>
        </div>

        {/* Right column: intro, stepper and live analysis (big for the projector) */}
        <div className="flex flex-1 flex-col gap-6 px-3 sm:px-0">
          <div className="hidden flex-col gap-6 lg:flex">
            {renderIntro()}
          </div>

          {/* Stepper */}
          <ol className="grid grid-cols-4 gap-2">
            {stages.map(({ key, icon: Icon }, i) => {
              const state = i < stageIndex ? "done" : i === stageIndex ? "current" : "next";
              return (
                <li
                  key={key}
                  className={`flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition-colors duration-500 sm:flex-row sm:text-left ${
                    state === "current" ? "bg-mint text-navy" : state === "done" ? "bg-white/10 text-mint" : "bg-white/5 text-white/40"
                  }`}
                  aria-current={state === "current" ? "step" : undefined}
                >
                  <Icon size={20} weight="bold" aria-hidden className="shrink-0" />
                  <span className="caption-3 sm:title-4">{t(key)}</span>
                </li>
              );
            })}
          </ol>

          <div className={card}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="heading-6">{t("panel.profile")}</h2>
              <span className="caption-3 text-mint">{answered}/{profileRows.length}</span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
              <div className="bar-fill h-full w-full rounded-full bg-mint" style={{ transform: `scaleX(${answered / profileRows.length})` }} />
            </div>
            {answered === 0 ? (
              <p className="mt-4 body-6 text-white/60">{t("panel.empty")}</p>
            ) : (
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 xl:grid-cols-3">
                {profileRows.map((r) => (
                  <div key={r.label}>
                    <dt className="caption-4 uppercase tracking-wide text-white/40">{t(r.label)}</dt>
                    <dd className={`title-3 ${r.value ? "text-white" : "text-white/20"}`}>{r.value ?? "—"}</dd>
                  </div>
                ))}
                {complete && (
                  <div>
                    <dt className="caption-4 uppercase tracking-wide text-white/40">{t("panel.installment")}</dt>
                    <dd className="title-3 text-mint">
                      {formatCOP(monthlyInstallment(profile as Profile))} × {profile.termMonths}
                    </dd>
                  </div>
                )}
                {complete && (
                  <div>
                    <dt className="caption-4 uppercase tracking-wide text-white/40">{t("field.maxInstallment")}</dt>
                    <dd className="title-3 text-mint">{formatCOP(paymentCapacity(profile as Profile).maxInstallment)}</dd>
                  </div>
                )}
                {complete && (
                  <div>
                    <dt className="caption-4 uppercase tracking-wide text-white/40">{t("field.minDown")}</dt>
                    <dd className="title-3 text-mint">{formatCOP(paymentCapacity(profile as Profile).minDownPayment)}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>

          <div className={card}>
            <h2 className="mb-4 flex items-center gap-2 heading-6">
              <ShieldCheckIcon size={24} weight="bold" className="text-mint" aria-hidden />
              {t("panel.rules")}
            </h2>
            {rules.length > 0 ? (
              <RulesList rules={rules} tone="dark" large />
            ) : (
              <p className="body-6 text-white/60">{t("panel.rulesEmpty")}</p>
            )}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className={card}>
              <h2 className="mb-6 flex items-center gap-2 heading-6">
                <ChartBarIcon size={24} weight="bold" className="text-mint" aria-hidden />
                {t("panel.ranking")}
              </h2>
              {ranking.length > 0 ? (
                <RankingBars ranking={ranking} large tone="dark" />
              ) : phase === "analyzing" ? (
                <div className="flex flex-col gap-4">
                  {[100, 90, 80, 70, 60, 50].map((w) => (
                    <div key={w} className="skeleton h-3 rounded-full bg-white/10" style={{ width: `${w}%` }} />
                  ))}
                </div>
              ) : (
                <p className="body-6 text-white/60">{t("panel.rankingEmpty")}</p>
              )}
            </div>
            <div className={card}>
              <h2 className="mb-6 flex items-center gap-2 heading-6">
                <ListChecksIcon size={24} weight="bold" className="text-mint" aria-hidden />
                {t("panel.application")}
              </h2>
              {attempts.length > 0 ? (
                <ApplicationList attempts={attempts} large tone="dark" />
              ) : (
                <p className="body-6 text-white/60">{t("bot.scoreTip")}</p>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-mint/10 p-6 ring-1 ring-mint/30">
            <h2 className="flex items-center gap-2 heading-6 text-mint">
              <FunctionIcon size={24} weight="bold" aria-hidden />
              {t("panel.formula")}
            </h2>
            <p className="mt-2 body-3 text-white/70">{t("panel.formulaText")}</p>
          </div>
        </div>
      </div>
    </section>
  );

  function renderIntro() {
    return (
      <>
        <div className="hidden flex-col gap-2 sm:flex">
          <h1 className="heading-4 text-hero-dark lg:heading-3">{t("demo.title")}</h1>
          <p className="title-2 text-white/70">{t("demo.subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={fillSample} className="btn bg-mint px-4 py-2 button-md text-navy shadow-lg shadow-mint/30 hover:bg-white">
            <LightningIcon size={20} weight="fill" aria-hidden />
            {t("demo.fillSample")}
          </button>
          <button onClick={start} className="btn bg-white/10 px-4 py-2 button-md text-white ring-1 ring-white/20 hover:bg-white/20">
            <ArrowCounterClockwiseIcon size={20} weight="bold" aria-hidden />
            {t("demo.restart")}
          </button>
        </div>
      </>
    );
  }
}
