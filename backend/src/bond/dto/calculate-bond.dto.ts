import { IsNumber, IsEnum, Min, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CouponFrequency } from '../interfaces/bond.interfaces';

export class CalculateBondDto {
  @ApiProperty({ example: 1000 })
  @IsNumber()
  @IsPositive()
  faceValue: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(0)
  annualCouponRate: number;

  @ApiProperty({ example: 950 })
  @IsNumber()
  @IsPositive()
  marketPrice: number;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @IsPositive()
  yearsToMaturity: number;

  @ApiProperty({ enum: CouponFrequency, example: CouponFrequency.SEMI_ANNUAL })
  @IsEnum(CouponFrequency)
  couponFrequency: CouponFrequency;
}
