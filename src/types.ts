export interface PlatformRule {
  id: string;
  name: string;
  type: string;
  defaultCommission: number;
  defaultFixedFee: number;
  threshold?: number;
  alwaysApplyFixed: boolean;
  color: string;
  logoUrl: string;
}

export interface CalculationResult {
  commissionValue: number;
  fixedFeeValue: number;
  taxValue: number;
  marketingValue: number;
  totalDeductions: number;
  netRevenue: number;
  profit: number;
  margin: number;
  roi: number;
  breakEven: number;
  totalProductCost: number;
}

export type TaxRegime = 'simples_nacional' | 'lucro_presumido' | 'lucro_real';

export interface CalculatorState {
  cost: number | '';
  salePrice: number | '';
  shippingCost: number | '';
  taxRate: number | '';
  taxRegime: TaxRegime;
  marketingRate: number | '';
  otherCosts: number | '';
  weight: number | '';
  customCommission: number | null;
  isKit: boolean;
  quantity: number | '';
}

export type ActiveView = 'dashboard' | 'clientes' | 'calculator' | 'planning';
