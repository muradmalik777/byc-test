import React from "react";
import { BondCalculationResult } from "../types/bond";

interface Props {
  result: BondCalculationResult;
}

const pct = (v: number) => (v * 100).toFixed(4) + "%";
const usd = (v: number) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const badgeClass = (status: string) => {
  if (status === "premium") return "badge badge-premium";
  if (status === "discount") return "badge badge-discount";
  return "badge badge-par";
};

const badgeLabel = (status: string) => {
  if (status === "premium") return "▲ Premium";
  if (status === "discount") return "▼ Discount";
  return "— Par";
};

export const ResultsSummary: React.FC<Props> = ({ result }) => (
  <div className='results-summary'>
    <h2>Results</h2>
    <div className='results-grid'>
      <div className='result-card'>
        <span className='result-label'>Current Yield</span>
        <span className='result-value'>{pct(result.currentYield)}</span>
      </div>
      <div className='result-card'>
        <span className='result-label'>Yield to Maturity (YTM)</span>
        <span className='result-value'>{pct(result.yieldToMaturity)}</span>
      </div>
      <div className='result-card'>
        <span className='result-label'>Total Interest Earned</span>
        <span className='result-value'>{usd(result.totalInterestEarned)}</span>
      </div>
      <div className='result-card'>
        <span className='result-label'>Premium / Discount</span>
        <span className={badgeClass(result.premiumOrDiscount)}>{badgeLabel(result.premiumOrDiscount)}</span>
      </div>
    </div>
  </div>
);
