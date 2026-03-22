import { PLATFORMS, ML_SHIPPING_TABLE_2026 } from '../constants';
import type { CalculationResult, CalculatorState } from '../types';

const PRICE_BRACKETS = [19, 49, 79, 100, 120, 150, 200] as const;

export function getShippingPriceIndex(salePrice: number): number {
  for (let i = 0; i < PRICE_BRACKETS.length; i++) {
    if (salePrice < PRICE_BRACKETS[i]) return i;
  }
  return 7;
}

export function getMLShippingCost(salePrice: number, weight: number): number {
  const priceIndex = getShippingPriceIndex(salePrice);
  const tiers = Object.keys(ML_SHIPPING_TABLE_2026).map(Number).sort((a, b) => a - b);
  const tier = tiers.find(w => w >= weight) ?? 999.0;
  return ML_SHIPPING_TABLE_2026[tier]?.[priceIndex] ?? 0;
}

export function calculateResults(
  inputs: CalculatorState,
  platformId: string
): CalculationResult {
  const platform = PLATFORMS.find(p => p.id === platformId) ?? PLATFORMS[0];
  const getVal = (val: number | ''): number => (val === '' ? 0 : val);

  const cost = getVal(inputs.cost);
  const salePrice = getVal(inputs.salePrice);
  const shippingCost = getVal(inputs.shippingCost);
  const taxRate = getVal(inputs.taxRate);
  const marketingRate = getVal(inputs.marketingRate);
  const otherCosts = getVal(inputs.otherCosts);
  const quantity = inputs.isKit ? getVal(inputs.quantity) : 1;

  const commissionRate = inputs.customCommission ?? platform.defaultCommission;
  const commissionValue = salePrice * (commissionRate / 100);

  let fixedFeeValue = 0;
  if (platform.alwaysApplyFixed) {
    fixedFeeValue = platform.defaultFixedFee;
  } else if (platform.threshold !== undefined && salePrice < platform.threshold) {
    fixedFeeValue = platform.defaultFixedFee;
  }

  const taxValue = salePrice * (taxRate / 100);
  const marketingValue = salePrice * (marketingRate / 100);
  const totalProductCost = cost * quantity;

  const totalDeductions =
    commissionValue + fixedFeeValue + taxValue + marketingValue + shippingCost + otherCosts;

  const netRevenue = salePrice - totalDeductions;
  const profit = netRevenue - totalProductCost;
  const margin = salePrice > 0 ? (profit / salePrice) * 100 : 0;
  const roi = totalProductCost > 0 ? (profit / totalProductCost) * 100 : 0;

  const variableRate = (commissionRate + taxRate + marketingRate) / 100;
  const hardCosts =
    totalProductCost +
    shippingCost +
    otherCosts +
    (salePrice < (platform.threshold ?? 0) ? platform.defaultFixedFee : 0);
  const breakEven = 1 - variableRate > 0 ? hardCosts / (1 - variableRate) : 0;

  return {
    commissionValue,
    fixedFeeValue,
    taxValue,
    marketingValue,
    totalDeductions,
    netRevenue,
    profit,
    margin,
    roi,
    breakEven,
    totalProductCost,
  };
}
