export enum CouponFrequency {
  ANNUAL = "annual",
  SEMI_ANNUAL = "semi-annual"
}

export interface BondInput {
  faceValue: number;
  annualCouponRate: number;
  marketPrice: number;
  yearsToMaturity: number;
  couponFrequency: CouponFrequency;
}

export interface CashFlowPeriod {
  period: number;
  paymentDate: string;
  couponPayment: number;
  cumulativeInterest: number;
  remainingPrincipal: number;
}

export interface BondCalculationResult {
  currentYield: number;
  yieldToMaturity: number;
  totalInterestEarned: number;
  premiumOrDiscount: "premium" | "discount" | "par";
  cashFlowSchedule: CashFlowPeriod[];
}
