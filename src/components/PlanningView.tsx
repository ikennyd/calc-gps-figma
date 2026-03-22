import { useState } from 'react';
import { PLATFORMS, INITIAL_STATE } from '../constants';
import type { CalculatorState } from '../types';
import { calculateResults, getMLShippingCost } from '../lib/calculations';

function fmt(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function pct(n: number) {
  return `${n.toFixed(1)}%`;
}

export default function PlanningView() {
  const [platformId, setPlatformId] = useState('ml_classic');
  const [state] = useState<CalculatorState>(INITIAL_STATE);
  const [units, setUnits] = useState(100);

  const getVal = (v: number | '') => (v === '' ? 0 : v);

  const computedState = { ...state };
  if (platformId.startsWith('ml_')) {
    computedState.shippingCost = getMLShippingCost(getVal(state.salePrice), getVal(state.weight));
  }

  const result = calculateResults(computedState, platformId);
  const projectedRevenue = getVal(state.salePrice) * units;
  const projectedProfit = result.profit * units;
  const totalCost = (result.totalProductCost + result.totalDeductions) * units;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Planning</h1>
          <p className="page-sub">Projeção de resultados por volume de vendas</p>
        </div>
      </div>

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
            </button>
          ))}
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h2 className="card-title">Volume de Vendas</h2>
          <div className="input-field">
            <label className="input-label">Unidades por mês</label>
            <div className="input-wrapper">
              <input
                type="number"
                className="input"
                value={units}
                min={1}
                onChange={e => setUnits(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="planning-note">
            Usando os dados da calculadora (custo {fmt(getVal(state.cost))}, preço{' '}
            {fmt(getVal(state.salePrice))}). Ajuste os valores na aba Calculator.
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Projeção Mensal</h2>
          <div className="planning-kpis">
            <div className="pkpi">
              <div className="pkpi-label">Receita Bruta</div>
              <div className="pkpi-value">{fmt(projectedRevenue)}</div>
            </div>
            <div className="pkpi">
              <div className="pkpi-label">Custo Total</div>
              <div className="pkpi-value text-red">{fmt(totalCost)}</div>
            </div>
            <div className="pkpi">
              <div className="pkpi-label">Lucro Projetado</div>
              <div className={`pkpi-value ${projectedProfit >= 0 ? 'text-green' : 'text-red'}`}>
                {fmt(projectedProfit)}
              </div>
            </div>
            <div className="pkpi">
              <div className="pkpi-label">Margem</div>
              <div className={`pkpi-value ${result.margin >= 0 ? 'text-green' : 'text-red'}`}>
                {pct(result.margin)}
              </div>
            </div>
            <div className="pkpi">
              <div className="pkpi-label">ROI</div>
              <div className="pkpi-value">{pct(result.roi)}</div>
            </div>
            <div className="pkpi">
              <div className="pkpi-label">Preço de Empate</div>
              <div className="pkpi-value">{fmt(result.breakEven)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
