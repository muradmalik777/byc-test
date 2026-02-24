import { Injectable } from '@nestjs/common';
import {
  BondCalculationResult,
  CashFlowPeriod,
  CouponFrequency,
} from './interfaces/bond.interfaces';
import { CalculateBondDto } from './dto/calculate-bond.dto';

@Injectable()
export class BondService {
  calculate(dto: CalculateBondDto): BondCalculationResult {
    const {
      faceValue,
      annualCouponRate,
      marketPrice,
      yearsToMaturity,
      couponFrequency,
    } = dto;

    const periodsPerYear =
      couponFrequency === CouponFrequency.SEMI_ANNUAL ? 2 : 1;
    const totalPeriods = yearsToMaturity * periodsPerYear;
    const couponPerPeriod =
      (faceValue * (annualCouponRate / 100)) / periodsPerYear;

    const currentYield = this.computeCurrentYield(
      faceValue,
      annualCouponRate,
      marketPrice,
    );
    const perPeriodYTM = this.computeYTM(
      faceValue,
      couponPerPeriod,
      marketPrice,
      totalPeriods,
    );
    const yieldToMaturity = perPeriodYTM * periodsPerYear;
    const totalInterestEarned = couponPerPeriod * totalPeriods;
    const premiumOrDiscount = this.determinePremiumDiscount(
      marketPrice,
      faceValue,
    );
    const cashFlowSchedule = this.buildCashFlowSchedule(
      faceValue,
      couponPerPeriod,
      totalPeriods,
      periodsPerYear,
    );

    return {
      currentYield: this.round(currentYield, 6),
      yieldToMaturity: this.round(yieldToMaturity, 6),
      totalInterestEarned: this.round(totalInterestEarned, 2),
      premiumOrDiscount,
      cashFlowSchedule,
    };
  }

  private computeCurrentYield(
    faceValue: number,
    annualCouponRate: number,
    marketPrice: number,
  ): number {
    const annualCoupon = faceValue * (annualCouponRate / 100);
    return annualCoupon / marketPrice;
  }

  private computeYTM(
    faceValue: number,
    couponPerPeriod: number,
    marketPrice: number,
    totalPeriods: number,
  ): number {
    let r = this.approximateYTM(
      faceValue,
      couponPerPeriod,
      marketPrice,
      totalPeriods,
    );

    for (let i = 0; i < 1000; i++) {
      const { price, dPrice } = this.bondPriceAndDerivative(
        faceValue,
        couponPerPeriod,
        r,
        totalPeriods,
      );
      const diff = price - marketPrice;
      if (Math.abs(diff) < 1e-10) break;
      if (dPrice === 0) break;
      r -= diff / dPrice;
    }

    return r;
  }

  private approximateYTM(
    faceValue: number,
    couponPerPeriod: number,
    marketPrice: number,
    totalPeriods: number,
  ): number {
    if (totalPeriods === 0) return 0;
    return (
      (couponPerPeriod + (faceValue - marketPrice) / totalPeriods) /
      ((faceValue + marketPrice) / 2)
    );
  }

  private bondPriceAndDerivative(
    faceValue: number,
    couponPerPeriod: number,
    r: number,
    totalPeriods: number,
  ) {
    let price = 0;
    let dPrice = 0;

    for (let t = 1; t <= totalPeriods; t++) {
      const df = Math.pow(1 + r, -t);
      price += couponPerPeriod * df;
      dPrice += -t * couponPerPeriod * Math.pow(1 + r, -(t + 1));
    }

    price += faceValue * Math.pow(1 + r, -totalPeriods);
    dPrice += -totalPeriods * faceValue * Math.pow(1 + r, -(totalPeriods + 1));

    return { price, dPrice };
  }

  private determinePremiumDiscount(
    marketPrice: number,
    faceValue: number,
  ): 'premium' | 'discount' | 'par' {
    if (marketPrice > faceValue) return 'premium';
    if (marketPrice < faceValue) return 'discount';
    return 'par';
  }

  private buildCashFlowSchedule(
    faceValue: number,
    couponPerPeriod: number,
    totalPeriods: number,
    periodsPerYear: number,
  ): CashFlowPeriod[] {
    const schedule: CashFlowPeriod[] = [];
    let cumulativeInterest = 0;
    const today = new Date();

    for (let t = 1; t <= totalPeriods; t++) {
      cumulativeInterest += couponPerPeriod;

      const paymentDate = new Date(today);
      paymentDate.setMonth(paymentDate.getMonth() + (12 / periodsPerYear) * t);

      schedule.push({
        period: t,
        paymentDate: paymentDate.toISOString().split('T')[0],
        couponPayment: this.round(couponPerPeriod, 2),
        cumulativeInterest: this.round(cumulativeInterest, 2),
        remainingPrincipal: this.round(faceValue, 2),
      });
    }

    return schedule;
  }

  private round(value: number, decimals: number): number {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }
}
