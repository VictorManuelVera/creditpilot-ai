// ---------------------------------------------------------------------------
// Approval probability formula (SIMULATED — for the class demo only).
//
// 1. We estimate the monthly installment with a simple flat interest:
//      financed    = product value - down payment
//      installment = financed * (1 + MONTHLY_RATE * TERM_MONTHS) / TERM_MONTHS
//
// 2. We turn the profile into 5 factors, each between 0 (bad) and 1 (good):
//      affordability : (installment + current credit payments) / income
//                      (<= 15% → 1, >= 50% → 0)
//      job           : employee 1.0, retired 0.8, independent 0.55
//      age           : 18-21 → 0.6, 22-60 → 1.0, 61-70 → 0.7, 71+ → 0.4
//      downPayment   : down payment / value  (30% or more → 1)
//      credits       : 0 active credits → 1, 1 → 0.7, 2 → 0.5, 3 → 0.3
//
// 3. Each platform has its own weights (they add up to 1), a product fit and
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

export const MONTHLY_RATE = 0.019; // 1.9% flat per month (simulated)
export const TERM_MONTHS = 24;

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

export function monthlyInstallment(profile: Profile): number {
  const financed = Math.max(0, profile.productValue - profile.downPayment);
  return Math.round((financed * (1 + MONTHLY_RATE * TERM_MONTHS)) / TERM_MONTHS);
}

/** Share of the monthly income that goes to debt: new installment + current credits. */
export function debtToIncome(profile: Profile): number {
  if (profile.income <= 0) return 1;
  return (monthlyInstallment(profile) + profile.activeCreditsPayment) / profile.income;
}

export function computeFactors(profile: Profile): Factors {
  const ratio = debtToIncome(profile);
  const affordability = clamp((0.5 - ratio) / (0.5 - 0.15), 0, 1);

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
