import { useState, useCallback } from 'react';
import { PLATFORMS, TAX_REGIMES, INITIAL_STATE } from '../constants';
import type { CalculatorState, TaxRegime } from '../types';
import { calculateResults, getMLShippingCost } from '../lib/calculations';
import FinancialBreakdown from './FinancialBreakdown';
import PlatformComparison from './PlatformComparison';

function fmt(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function pct(n: number) {
  return `${n.toFixed(1)}%`;
}

export default function CalculatorView() {
  const [platformId, setPlatformId] = useState('ml_classic');
  const [state, setState] = useState<CalculatorState>(INITIAL_STATE);

  const getVal = (val: number | '') => (val === '' ? 0 : val);

  const handleChange = useCallback(
    (field: keyof CalculatorState, value: string | boolean | number | TaxRegime | null) => {
      setState(prev => {
        const next = { ...prev };
        if (field === 'taxRegime') {
          next.taxRegime = value as TaxRegime;
          const regime = TAX_REGIMES.find(r => r.id === value);
          if (regime && regime.id !== 'lucro_real') next.taxRate = regime.rate;
        } else if (field === 'isKit') {
          next.isKit = value as boolean;
        } else if (field === 'customCommission') {
          next.customCommission = value === '' || value === null ? null : Number(value);
        } else {
          (next as Record<string, unknown>)[field] = value === '' ? '' : Number(value);
        }
        return next;
      });
    },
    []
  );

  // Compute shipping for ML
  const computedState = { ...state };
  if (platformId.startsWith('ml_')) {
    computedState.shippingCost = getMLShippingCost(
      getVal(state.salePrice),
      getVal(state.weight)
    );
  } else if (platformId === 'shopee_free') {
    computedState.shippingCost = 0;
  }

  const result = calculateResults(computedState, platformId);
  const platform = PLATFORMS.find(p => p.id === platformId)!;

  const profitColor =
    result.profit > 0 ? '#00C853' : result.profit < 0 ? '#FF5252' : '#9E9E9E';

  return (
    <div className="calc-layout">
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Calculadora de Lucro</h1>
          <p className="page-sub">Compare plataformas e descubra sua margem real</p>
        </div>
        <div className="header-kpis">
          <div className="kpi-pill">
            <span className="kpi-label">Lucro</span>
            <span className="kpi-value" style={{ color: profitColor }}>
              {fmt(result.profit)}
            </span>
          </div>
          <div className="kpi-pill">
            <span className="kpi-label">Margem</span>
            <span className="kpi-value" style={{ color: profitColor }}>
              {pct(result.margin)}
            </span>
          </div>
          <div className="kpi-pill">
            <span className="kpi-label">ROI</span>
            <span className="kpi-value" style={{ color: profitColor }}>
              {pct(result.roi)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Platform Selector ── */}
      <div className="card">
        <h2 className="card-title">Plataforma</h2>
        <div className="platform-grid">
          {PLATFORMS.map(p => (
            <button
              key={p.id}
              className={`platform-btn ${platformId === p.id ? 'platform-btn--active' : ''}`}
              style={platformId === p.id ? { borderColor: p.color, background: `${p.color}18` } : {}}
              onClick={() => setPlatformId(p.id)}
            >
              {p.logoUrl ? (
                <img src={p.logoUrl} alt={p.name} className="platform-logo" />
              ) : (
                <span className="platform-emoji">
                  {p.name === 'Magalu' ? '🏬' : p.name === 'TikTok' ? '🎵' : '🛒'}
                </span>
              )}
              <div>
                <div className="platform-name">{p.name}</div>
                <div className="platform-type">{p.type}</div>
              </div>
              <div className="platform-commission">{p.defaultCommission}%</div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Inputs + Breakdown ── */}
      <div className="two-col">
        {/* Left: Inputs */}
        <div className="card">
          <h2 className="card-title">Dados do Produto</h2>
          <div className="form-grid">
            <InputField
              label="Preço de Venda"
              value={state.salePrice}
              prefix="R$"
              onChange={v => handleChange('salePrice', v)}
            />
            <InputField
              label="Custo do Produto"
              value={state.cost}
              prefix="R$"
              onChange={v => handleChange('cost', v)}
            />
            <InputField
              label="Peso (kg)"
              value={state.weight}
              suffix="kg"
              onChange={v => handleChange('weight', v)}
              hint={
                platformId.startsWith('ml_')
                  ? `Frete ML: ${fmt(getVal(computedState.shippingCost as number | ''))}`
                  : undefined
              }
            />
            {!platformId.startsWith('ml_') && (
              <InputField
                label="Custo de Frete"
                value={state.shippingCost}
                prefix="R$"
                onChange={v => handleChange('shippingCost', v)}
              />
            )}
            <InputField
              label="Outros Custos"
              value={state.otherCosts}
              prefix="R$"
              onChange={v => handleChange('otherCosts', v)}
            />
            <InputField
              label="Marketing (%)"
              value={state.marketingRate}
              suffix="%"
              onChange={v => handleChange('marketingRate', v)}
            />
          </div>

          <div className="divider" />

          {/* Tax Regime */}
          <h3 className="section-label">Regime Tributário</h3>
          <div className="tax-pills">
            {TAX_REGIMES.map(r => (
              <button
                key={r.id}
                className={`tax-pill ${state.taxRegime === r.id ? 'tax-pill--active' : ''}`}
                onClick={() => handleChange('taxRegime', r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <InputField
            label="Alíquota de Imposto (%)"
            value={state.taxRate}
            suffix="%"
            onChange={v => handleChange('taxRate', v)}
          />

          <div className="divider" />

          {/* Custom Commission */}
          <h3 className="section-label">Comissão Personalizada</h3>
          <div className="custom-comm-row">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={state.customCommission !== null}
                onChange={e =>
                  handleChange(
                    'customCommission',
                    e.target.checked ? platform.defaultCommission : null
                  )
                }
              />
              <span>Personalizar comissão</span>
            </label>
          </div>
          {state.customCommission !== null && (
            <InputField
              label={`Comissão (padrão: ${platform.defaultCommission}%)`}
              value={state.customCommission}
              suffix="%"
              onChange={v =>
                handleChange('customCommission', v)
              }
            />
          )}

          <div className="divider" />

          {/* Kit */}
          <div className="kit-row">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={state.isKit}
                onChange={e => handleChange('isKit', e.target.checked)}
              />
              <span>É um kit / combo</span>
            </label>
            {state.isKit && (
              <InputField
                label="Quantidade de unidades"
                value={state.quantity}
                onChange={v => handleChange('quantity', v)}
              />
            )}
          </div>
        </div>

        {/* Right: Financial Breakdown */}
        <FinancialBreakdown
          result={result}
          state={computedState}
          platform={platform}
        />
      </div>

      {/* ── Comparison Table ── */}
      <PlatformComparison baseState={computedState} activePlatformId={platformId} />
    </div>
  );
}

interface InputFieldProps {
  label: string;
  value: number | '';
  prefix?: string;
  suffix?: string;
  hint?: string;
  onChange: (v: string) => void;
}

function InputField({ label, value, prefix, suffix, hint, onChange }: InputFieldProps) {
  return (
    <div className="input-field">
      <label className="input-label">{label}</label>
      <div className="input-wrapper">
        {prefix && <span className="input-adornment">{prefix}</span>}
        <input
          type="number"
          className="input"
          value={value}
          step="0.01"
          min="0"
          onChange={e => onChange(e.target.value)}
        />
        {suffix && <span className="input-adornment input-adornment--right">{suffix}</span>}
      </div>
      {hint && <div className="input-hint">{hint}</div>}
    </div>
  );
}
