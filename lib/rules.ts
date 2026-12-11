// ---------------------------------------------------------------------------
// Hard rejection rules (SIMULATED — for the class demo only).
//
// These rules apply to ALL 6 platforms. If the profile breaks any of them, the
// credit is rejected right away and no platform is consulted, so the customer's
// credit score is not affected. Change the limits here to make the demo
// stricter or more flexible.
// ---------------------------------------------------------------------------
import { debtToIncome, type Profile } from "./scoring";

export const LIMITS = {
  /** Max share of income for new installment + current credit payments */
  maxDebtToIncome: 0.5,
  /** Minimum down payment as a share of the price, per product */
  minDownPayment: { motorcycle: 0.1, appliance: 0 },
  /** Oldest age accepted when applying */
  maxAge: 70,
  /** Max number of active credits */
  maxActiveCredits: 3,
};

export type RuleId = "capacity" | "downPayment" | "age" | "creditsCount" | "overdue";

export type RuleResult = {
  id: RuleId;
  passed: boolean;
  /** Values shown to the user in the explanation */
  params: Record<string, string | number>;
};

const pct = (n: number) => `${Math.round(n * 100)}%`;

export function checkRules(profile: Profile): RuleResult[] {
  const dti = debtToIncome(profile);
  const minDown = LIMITS.minDownPayment[profile.product];
  const downPct = profile.productValue > 0 ? profile.downPayment / profile.productValue : 0;

  return [
    {
      id: "capacity",
      passed: dti <= LIMITS.maxDebtToIncome,
      params: { value: pct(dti), limit: pct(LIMITS.maxDebtToIncome) },
    },
    {
      id: "downPayment",
      passed: downPct >= minDown,
      params: { value: pct(downPct), limit: pct(minDown) },
    },
    {
      id: "age",
      passed: profile.age <= LIMITS.maxAge,
      params: { value: profile.age, limit: LIMITS.maxAge },
    },
    {
      id: "creditsCount",
      passed: profile.activeCreditsCount <= LIMITS.maxActiveCredits,
      params: { value: profile.activeCreditsCount, limit: LIMITS.maxActiveCredits },
    },
    {
      id: "overdue",
      passed: !profile.hasOverdueCredits,
      params: {},
    },
  ];
}
