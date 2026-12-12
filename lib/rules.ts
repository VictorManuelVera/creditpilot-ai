// ---------------------------------------------------------------------------
// Basic requirements (SIMULATED — for the class demo only).
//
// These rules apply to ALL 6 platforms. If the profile breaks any of them, the
// credit is rejected right away and no platform is consulted, so the customer's
// credit score is not affected. Change the limits here to make the demo
// stricter or more flexible.
//
// The down payment is NOT a fixed percentage: it is only required when the
// customer's income can't cover the installment (see paymentCapacity in
// scoring.ts):
//   available      = income − expenses − current credit payments
//   maxInstallment = min(70% of available, 50% of income − current payments)
//   maxFinanced    = amount that maxInstallment pays at 2.8% per month in the chosen term
//   minDownPayment = max(0, price − maxFinanced)
// ---------------------------------------------------------------------------
import { paymentCapacity, type Profile } from "./scoring";
import { formatCOP } from "./format";

export const LIMITS = {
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

export function checkRules(profile: Profile): RuleResult[] {
  const cap = paymentCapacity(profile);

  return [
    {
      // Something must be left after expenses and current debts
      id: "capacity",
      passed: cap.available > 0 && cap.maxInstallment > 0,
      params: { value: formatCOP(cap.available) },
    },
    {
      // Down payment only needed when the income can't cover the whole price
      id: "downPayment",
      passed: profile.downPayment >= cap.minDownPayment,
      params: { value: formatCOP(profile.downPayment), limit: formatCOP(cap.minDownPayment) },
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
