import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BondService } from './bond.service';
import { CalculateBondDto } from './dto/calculate-bond.dto';
import type { BondCalculationResult } from './interfaces/bond.interfaces';

@ApiTags('Bond')
@Controller('api/bond')
export class BondController {
  constructor(private readonly bondService: BondService) {}

  @Post('calculate')
  @ApiOperation({ summary: 'Calculate bond yields and cash-flow schedule' })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 400 })
  calculate(@Body() dto: CalculateBondDto): BondCalculationResult {
    return this.bondService.calculate(dto);
  }
}
