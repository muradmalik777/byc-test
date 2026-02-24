import { Test, TestingModule } from '@nestjs/testing';
import { BondService } from './bond.service';
import { CouponFrequency } from './interfaces/bond.interfaces';

describe('BondService', () => {
  let service: BondService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BondService],
    }).compile();

    service = module.get<BondService>(BondService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculate', () => {
    it('should calculate correctly for a discount bond (annual)', () => {
      const result = service.calculate({
        faceValue: 1000,
        annualCouponRate: 5,
        marketPrice: 950,
        yearsToMaturity: 10,
        couponFrequency: CouponFrequency.ANNUAL,
      });

      expect(result.currentYield).toBeCloseTo(0.052632, 4);
      expect(result.yieldToMaturity).toBeGreaterThan(0.05);
      expect(result.totalInterestEarned).toBe(500);
      expect(result.premiumOrDiscount).toBe('discount');
      expect(result.cashFlowSchedule).toHaveLength(10);
    });

    it('should calculate correctly for a premium bond (semi-annual)', () => {
      const result = service.calculate({
        faceValue: 1000,
        annualCouponRate: 8,
        marketPrice: 1050,
        yearsToMaturity: 5,
        couponFrequency: CouponFrequency.SEMI_ANNUAL,
      });

      expect(result.currentYield).toBeCloseTo(0.07619, 3);
      expect(result.yieldToMaturity).toBeLessThan(0.08);
      expect(result.totalInterestEarned).toBe(400);
      expect(result.premiumOrDiscount).toBe('premium');
      expect(result.cashFlowSchedule).toHaveLength(10);
    });

    it('should identify par bond', () => {
      const result = service.calculate({
        faceValue: 1000,
        annualCouponRate: 5,
        marketPrice: 1000,
        yearsToMaturity: 10,
        couponFrequency: CouponFrequency.ANNUAL,
      });

      expect(result.premiumOrDiscount).toBe('par');
      expect(result.yieldToMaturity).toBeCloseTo(0.05, 4);
    });

    it('should produce correct cash flow schedule structure', () => {
      const result = service.calculate({
        faceValue: 1000,
        annualCouponRate: 6,
        marketPrice: 980,
        yearsToMaturity: 3,
        couponFrequency: CouponFrequency.SEMI_ANNUAL,
      });

      expect(result.cashFlowSchedule).toHaveLength(6);
      const first = result.cashFlowSchedule[0];
      expect(first.period).toBe(1);
      expect(first.couponPayment).toBe(30);
      expect(first.cumulativeInterest).toBe(30);
      expect(first.remainingPrincipal).toBe(1000);

      const last = result.cashFlowSchedule[5];
      expect(last.period).toBe(6);
      expect(last.cumulativeInterest).toBe(180);
    });
  });
});
