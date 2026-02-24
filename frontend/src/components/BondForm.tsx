import React, { useState } from "react";
import { BondInput, CouponFrequency } from "../types/bond";

interface Props {
  onSubmit: (input: BondInput) => void;
  isLoading: boolean;
}

const DEFAULT_VALUES: BondInput = {
  faceValue: 1000,
  annualCouponRate: 5,
  marketPrice: 950,
  yearsToMaturity: 10,
  couponFrequency: CouponFrequency.SEMI_ANNUAL
};

export const BondForm: React.FC<Props> = ({ onSubmit, isLoading }) => {
  const [form, setForm] = useState<BondInput>(DEFAULT_VALUES);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "couponFrequency" ? value : parseFloat(value) || 0
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className='bond-form'>
      <h2>Bond Parameters</h2>

      <div className='form-grid'>
        <div className='form-group'>
          <label htmlFor='faceValue'>Face Value ($)</label>
          <input
            id='faceValue'
            name='faceValue'
            type='number'
            step='any'
            min='0.01'
            value={form.faceValue}
            onChange={handleChange}
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='annualCouponRate'>Annual Coupon Rate (%)</label>
          <input
            id='annualCouponRate'
            name='annualCouponRate'
            type='number'
            step='any'
            min='0'
            value={form.annualCouponRate}
            onChange={handleChange}
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='marketPrice'>Market Price ($)</label>
          <input
            id='marketPrice'
            name='marketPrice'
            type='number'
            step='any'
            min='0.01'
            value={form.marketPrice}
            onChange={handleChange}
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='yearsToMaturity'>Years to Maturity</label>
          <input
            id='yearsToMaturity'
            name='yearsToMaturity'
            type='number'
            step='any'
            min='0.01'
            value={form.yearsToMaturity}
            onChange={handleChange}
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='couponFrequency'>Coupon Frequency</label>
          <select id='couponFrequency' name='couponFrequency' value={form.couponFrequency} onChange={handleChange}>
            <option value={CouponFrequency.ANNUAL}>Annual</option>
            <option value={CouponFrequency.SEMI_ANNUAL}>Semi-Annual</option>
          </select>
        </div>
      </div>

      <button type='submit' disabled={isLoading} className='btn-calculate'>
        {isLoading ? "Calculating…" : "Calculate"}
      </button>
    </form>
  );
};
