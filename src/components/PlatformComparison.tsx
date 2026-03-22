import { PLATFORMS } from '../constants';
import type { CalculatorState } from '../types';
import { calculateResults, getMLShippingCost } from '../lib/calculations';

interface Props {
  baseState: CalculatorState;
  activePlatformId: string;
}

function fmt(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function pct(n: number) {
  return `${n.toFixed(1)}%`;
}

export default function PlatformComparison({ baseState, activePlatformId }: Props) {
  const getVal = (v: number | '') => (v === '' ? 0 : v);

  const rows = PLATFORMS.map(p => {
    const stateForPlatform = { ...baseState };
    if (p.id.startsWith('ml_')) {
      stateForPlatform.shippingCost = getMLShippingCost(
        getVal(baseState.salePrice),
        getVal(baseState.weight)
      );
    } else if (p.id === 'shopee_free') {
      stateForPlatform.shippingCost = 0;
    }
    const r = calculateResults(stateForPlatform, p.id);
    return { platform: p, result: r };
  });

  const best = rows.reduce((a, b) => (a.result.profit > b.result.profit ? a : b));

  return (
    <div className="card">
      <h2 className="card-title">Comparativo de Plataformas</h2>
      <p className="card-sub">Mesmos dados de entrada em todas as plataformas</p>

      <div className="comparison-table-wrapper">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Plataforma</th>
              <th>Comissão</th>
              <th>Taxa Fixa</th>
              <th>Frete</th>
              <th>Imposto</th>
              <th>Marketing</th>
              <th>Total Taxas</th>
              <th>Lucro</th>
              <th>Margem</th>
              <th>ROI</th>
              <th>Preço Empate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ platform: p, result: r }) => {
              const isActive = p.id === activePlatformId;
              const isBest = p.id === best.platform.id;
              const shippingCost = getVal(
                p.id.startsWith('ml_')
                  ? getMLShippingCost(getVal(baseState.salePrice), getVal(baseState.weight))
                  : p.id === 'shopee_free'
                  ? 0
                  : baseState.shippingCost
              );
              const totalTaxes = r.commissionValue + r.fixedFeeValue + r.taxValue + r.marketingValue + shippingCost;

              return (
                <tr
                  key={p.id}
                  className={`
                    ${isActive ? 'row--active' : ''}
                    ${isBest ? 'row--best' : ''}
                  `}
                >
                  <td>
                    <div className="platform-cell">
                      {p.logoUrl ? (
                        <img src={p.logoUrl} alt={p.name} className="platform-cell-logo" />
                      ) : (
                        <span>{p.name[0]}</span>
                      )}
                      <div>
                        <div className="platform-cell-name">{p.name}</div>
                        <div className="platform-cell-type">{p.type}</div>
                      </div>
                      {isBest && <span className="best-badge">Melhor</span>}
                    </div>
                  </td>
                  <td>{fmt(r.commissionValue)}</td>
                  <td>{fmt(r.fixedFeeValue)}</td>
                  <td>{fmt(shippingCost)}</td>
                  <td>{fmt(r.taxValue)}</td>
                  <td>{fmt(r.marketingValue)}</td>
                  <td className="text-orange">{fmt(totalTaxes)}</td>
                  <td className={r.profit >= 0 ? 'text-green' : 'text-red'}>
                    {fmt(r.profit)}
                  </td>
                  <td className={r.margin >= 0 ? 'text-green' : 'text-red'}>
                    {pct(r.margin)}
                  </td>
                  <td>{pct(r.roi)}</td>
                  <td>{fmt(r.breakEven)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
