import React from "react";
import { CashFlowPeriod } from "../types/bond";

interface Props {
  schedule: CashFlowPeriod[];
}

const usd = (v: number) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const CashFlowTable: React.FC<Props> = ({ schedule }) => (
  <div className='cashflow-section'>
    <h2>Cash Flow Schedule</h2>
    <div className='table-wrapper'>
      <table className='cashflow-table'>
        <thead>
          <tr>
            <th>Period</th>
            <th>Payment Date</th>
            <th>Coupon Payment</th>
            <th>Cumulative Interest</th>
            <th>Remaining Principal</th>
          </tr>
        </thead>
        <tbody>
          {schedule.map((row) => (
            <tr key={row.period}>
              <td>{row.period}</td>
              <td>{row.paymentDate}</td>
              <td>{usd(row.couponPayment)}</td>
              <td>{usd(row.cumulativeInterest)}</td>
              <td>{usd(row.remainingPrincipal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
