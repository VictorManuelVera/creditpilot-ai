// ---------------------------------------------------------------------------
// Approval probability formula (SIMULATED — for the class demo only).
//
// 1. Monthly installment with French amortization (fixed installment):
//      financed    = product value - down payment
//      r           = MONTHLY_RATE (2.8% per month, simulated)
//      n           = term chosen by the customer (3 to 64 months)
//      installment = financed × r / (1 − (1 + r)^−n)
//
// 2. Payment capacity (see paymentCapacity below):
//      available      = income − monthly expenses − current credit payments
//      maxInstallment = min(70% of available, 50% of income − current credit payments)
//
// 3. We turn the profile into 5 factors, each between 0 (bad) and 1 (good):
//      affordability : installment / maxInstallment  (<= 50% → 1, 100% → 0)
//      job           : employee 1.0, retired 0.8, independent 0.55
//      age           : 18-21 → 0.6, 22-60 → 1.0, 61-70 → 0.7, 71+ → 0.4
//      downPayment   : down payment / value  (30% or more → 1)
//      credits       : 0 active credits → 1, 1 → 0.7, 2 → 0.5, 3 → 0.3
//
// 4. Each platform has its own weights (they add up to 1), a product fit and
//    a strictness penalty:
//      score       = Σ weight × factor                      (0 … 1)
//      probability = (5 + 90 × score) × productFit − strictness
//    and the result is limited to 3%–97%.
//
// Different weights per platform → different profiles give different rankings.
//
// Before this formula runs, lib/rules.ts checks hard rules that apply to ALL
// platforms. A profile that breaks one of them is rejected without sending any
// application (so the credit score is not touched).
// ---------------------------------------------------------------------------

export type JobType = "employee" | "independent" | "retired";
export type Product = "motorcycle" | "appliance";

export type Profile = {
  name: string;
  idNumber: string;
  age: number;
  jobType: JobType;
  income: number;
  product: Product;
  productValue: number;
  downPayment: number;
  monthlyExpenses: number; // rent, food, utilities, transport…
  termMonths: number; // number of monthly installments chosen
  hasActiveCredits: boolean;
  activeCreditsCount: number; // 0 when hasActiveCredits is false
  activeCreditsPayment: number; // total monthly payment of current credits, in COP
  hasOverdueCredits: boolean; // any current credit in arrears (mora)
};

export type Factors = {
  affordability: number;
  job: number;
  age: number;
  downPayment: number;
  credits: number;
};

type Platform = {
  name: string;
  weights: Factors; // must add up to 1
  productFit: Record<Product, number>;
  strictness: number; // percentage points subtracted
};

export const MONTHLY_RATE = 0.028; // 2.8% per month (simulated)
export const TERM_OPTIONS = [3, 6, 12, 18, 24, 32, 48, 64];
/** Share of the money left after expenses and debts that can go to the new installment */
export const MAX_SHARE_OF_AVAILABLE = 0.7;
/** Max share of income for all credit installments together (new + current) */
export const MAX_DEBT_TO_INCOME = 0.5;

export const PLATFORMS: Platform[] = [
  {
    name: "Progreser",
    weights: { affordability: 0.3, job: 0.1, age: 0.1, downPayment: 0.25, credits: 0.25 },
    productFit: { motorcycle: 1, appliance: 0.75 },
    strictness: 0,
  },
  {
    name: "Galgo",
    weights: { affordability: 0.35, job: 0.05, age: 0.1, downPayment: 0.3, credits: 0.2 },
    productFit: { motorcycle: 1, appliance: 0.6 },
    strictness: 4,
  },
  {
    name: "Sistecrédito",
    weights: { affordability: 0.3, job: 0.15, age: 0.1, downPayment: 0.1, credits: 0.35 },
    productFit: { motorcycle: 0.8, appliance: 1 },
    strictness: 0,
  },
  {
    name: "Brilla",
    weights: { affordability: 0.25, job: 0.1, age: 0.15, downPayment: 0.1, credits: 0.4 },
    productFit: { motorcycle: 0.7, appliance: 1 },
    strictness: 2,
  },
  {
    name: "Banco de Bogotá",
    weights: { affordability: 0.3, job: 0.3, age: 0.1, downPayment: 0.1, credits: 0.2 },
    productFit: { motorcycle: 1, appliance: 1 },
    strictness: 15,
  },
  {
    name: "ADI",
    weights: { affordability: 0.3, job: 0.1, age: 0.1, downPayment: 0.3, credits: 0.2 },
    productFit: { motorcycle: 1, appliance: 0.9 },
    strictness: 8,
  },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Fixed monthly installment for an amount over n months (French amortization). */
export function installmentFor(amount: number, months: number): number {
  if (amount <= 0) return 0;
  const r = MONTHLY_RATE;
  return Math.round((amount * r) / (1 - Math.pow(1 + r, -months)));
}

/** Largest amount that can be financed with a given monthly installment over n months. */
export function financeableAmount(installment: number, months: number): number {
  if (installment <= 0) return 0;
  const r = MONTHLY_RATE;
  return Math.round((installment * (1 - Math.pow(1 + r, -months))) / r);
}

export function monthlyInstallment(profile: Profile): number {
  return installmentFor(profile.productValue - profile.downPayment, profile.termMonths);
}

export type Capacity = {
  available: number; // income − expenses − current credit payments
  maxInstallment: number; // biggest new installment the customer can afford
  maxFinanced: number; // biggest loan for the chosen term
  minDownPayment: number; // down payment needed so the loan fits
};

/** How much the customer can pay, and the down payment needed for the chosen term. */
export function paymentCapacity(profile: Profile, months = profile.termMonths): Capacity {
  const available = profile.income - profile.monthlyExpenses - profile.activeCreditsPayment;
  const maxInstallment = Math.max(
    0,
    Math.min(MAX_SHARE_OF_AVAILABLE * available, MAX_DEBT_TO_INCOME * profile.income - profile.activeCreditsPayment)
  );
  const maxFinanced = financeableAmount(maxInstallment, months);
  // Round up to the next $10.000 so the suggested amount is easy to read
  const minDownPayment = Math.max(0, Math.ceil((profile.productValue - maxFinanced) / 10_000) * 10_000);
  return { available, maxInstallment: Math.round(maxInstallment), maxFinanced, minDownPayment };
}

/** Shortest term that works with the down payment the customer offered, or null. */
export function shortestWorkingTerm(profile: Profile): number | null {
  return TERM_OPTIONS.find((m) => paymentCapacity(profile, m).minDownPayment <= profile.downPayment) ?? null;
}

export function computeFactors(profile: Profile): Factors {
  const { maxInstallment } = paymentCapacity(profile);
  const ratio = maxInstallment > 0 ? monthlyInstallment(profile) / maxInstallment : 2;
  const affordability = clamp((1 - ratio) / 0.5, 0, 1);

  const job = { employee: 1, retired: 0.8, independent: 0.55 }[profile.jobType];

  let age = 0.4;
  if (profile.age <= 21) age = 0.6;
  else if (profile.age <= 60) age = 1;
  else if (profile.age <= 70) age = 0.7;

  const downPct = profile.productValue > 0 ? profile.downPayment / profile.productValue : 0;
  const downPayment = clamp(downPct / 0.3, 0, 1);

  // 0 credits → 1, 1 → 0.7, 2 → 0.5, 3 → 0.3
  const credits = [1, 0.7, 0.5, 0.3][Math.min(profile.activeCreditsCount, 3)];

  return { affordability, job, age, downPayment, credits };
}

export type RankedPlatform = { name: string; probability: number };

/** Returns the 6 platforms sorted from highest to lowest approval probability. */
export function rankPlatforms(profile: Profile): RankedPlatform[] {
  const f = computeFactors(profile);
  return PLATFORMS.map((p) => {
    const w = p.weights;
    const score =
      w.affordability * f.affordability +
      w.job * f.job +
      w.age * f.age +
      w.downPayment * f.downPayment +
      w.credits * f.credits;
    const probability = (5 + 90 * score) * p.productFit[profile.product] - p.strictness;
    return { name: p.name, probability: Math.round(clamp(probability, 3, 97)) };
  }).sort((a, b) => b.probability - a.probability);
}

/** Simulated answer from a platform: approved with the given probability. */
export function simulateDecision(probability: number): boolean {
  return Math.random() * 100 < probability;
}
