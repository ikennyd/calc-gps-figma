import type { CalculationResult, CalculatorState, PlatformRule } from '../types';

interface Props {
  result: CalculationResult;
  state: CalculatorState;
  platform: PlatformRule;
}

function fmt(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function pct(n: number) {
  return `${n.toFixed(2)}%`;
}

function Row({
  label,
  value,
  highlight,
  indent,
  negative,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  indent?: boolean;
  negative?: boolean;
}) {
  return (
    <div
      className={`breakdown-row ${highlight ? 'breakdown-row--highlight' : ''} ${
        indent ? 'breakdown-row--indent' : ''
      }`}
    >
      <span className="breakdown-label">{label}</span>
      <span className={`breakdown-value ${negative ? 'text-red' : ''}`}>{value}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="breakdown-section">
      <div className="breakdown-section-title">{title}</div>
      {children}
    </div>
  );
}

export default function FinancialBreakdown({ result, state, platform }: Props) {
  const getVal = (v: number | '') => (v === '' ? 0 : v);
  const salePrice = getVal(state.salePrice);

  const profitColor =
    result.profit > 0 ? 'text-green' : result.profit < 0 ? 'text-red' : '';

  return (
    <div className="card breakdown-card">
      <h2 className="card-title">Detalhamento Financeiro</h2>
      <div className="breakdown-subtitle">
        {platform.name} — {platform.type}
      </div>

      {/* Summary KPIs */}
      <div className="breakdown-kpis">
        <div className="bkpi">
          <div className="bkpi-label">Lucro Líquido</div>
          <div className={`bkpi-value ${profitColor}`}>{fmt(result.profit)}</div>
        </div>
        <div className="bkpi">
          <div className="bkpi-label">Margem</div>
          <div className={`bkpi-value ${profitColor}`}>{pct(result.margin)}</div>
        </div>
        <div className="bkpi">
          <div className="bkpi-label">ROI</div>
          <div className={`bkpi-value ${profitColor}`}>{pct(result.roi)}</div>
        </div>
        <div className="bkpi">
          <div className="bkpi-label">Preço de Empate</div>
          <div className="bkpi-value">{fmt(result.breakEven)}</div>
        </div>
      </div>

      <div className="breakdown-divider" />

      {/* TAXAS — Análise */}
      <Section title="Taxas — Análise">
        <Row label="Preço de Venda" value={fmt(salePrice)} />
        <Row
          label="(-) Comissão de Venda"
          value={`${fmt(result.commissionValue)} (${pct(
            salePrice > 0 ? (result.commissionValue / salePrice) * 100 : 0
          )})`}
          negative
          indent
        />
        <Row
          label="(-) Taxa de Transação (Fixa)"
          value={fmt(result.fixedFeeValue)}
          negative
          indent
        />
        <Row
          label="(-) Imposto"
          value={`${fmt(result.taxValue)} (${pct(
            salePrice > 0 ? (result.taxValue / salePrice) * 100 : 0
          )})`}
          negative
          indent
        />
        <Row
          label="(-) Marketing"
          value={`${fmt(result.marketingValue)} (${pct(
            salePrice > 0 ? (result.marketingValue / salePrice) * 100 : 0
          )})`}
          negative
          indent
        />
        <Row
          label="Receita Líquida"
          value={fmt(result.netRevenue)}
          highlight
        />
      </Section>

      <div className="breakdown-divider" />

      {/* CUSTO — Logístico */}
      <Section title="Custo — Logístico">
        <Row
          label="(-) Custo de Frete"
          value={fmt(getVal(state.shippingCost))}
          negative
          indent
        />
        <Row
          label="(-) Outros Custos"
          value={fmt(getVal(state.otherCosts))}
          negative
          indent
        />
        <Row
          label="(-) Custo do Produto"
          value={fmt(result.totalProductCost)}
          negative
          indent
        />
        <Row
          label="Total Deduções"
          value={fmt(result.totalDeductions)}
          highlight
          negative
        />
      </Section>

      <div className="breakdown-divider" />

      {/* Resumo de Taxas */}
      <Section title="Resumo de Taxas">
        <div className="tax-summary-grid">
          <div className="tax-summary-item">
            <div className="ts-label">Transação (Fixa)</div>
            <div className="ts-value">{fmt(result.fixedFeeValue)}</div>
          </div>
          <div className="tax-summary-item">
            <div className="ts-label">Comissão de Venda</div>
            <div className="ts-value">{fmt(result.commissionValue)}</div>
          </div>
          <div className="tax-summary-item">
            <div className="ts-label">Frete</div>
            <div className="ts-value">{fmt(getVal(state.shippingCost))}</div>
          </div>
          <div className="tax-summary-item">
            <div className="ts-label">Imposto</div>
            <div className="ts-value">{fmt(result.taxValue)}</div>
          </div>
          <div className="tax-summary-item">
            <div className="ts-label">Marketing</div>
            <div className="ts-value">{fmt(result.marketingValue)}</div>
          </div>
          <div className="tax-summary-item tax-summary-item--total">
            <div className="ts-label">Total Taxas</div>
            <div className="ts-value">{fmt(result.totalDeductions - result.totalProductCost)}</div>
          </div>
        </div>
      </Section>

      {/* Profit Bar */}
      <div className="breakdown-divider" />
      <div className="profit-bar-section">
        <div className="profit-bar-labels">
          <span>Custo Total</span>
          <span>Lucro</span>
        </div>
        <div className="profit-bar">
          <div
            className="profit-bar-cost"
            style={{
              width: `${salePrice > 0 ? Math.min((result.totalDeductions + result.totalProductCost) / salePrice * 100, 100) : 0}%`,
            }}
          />
          {result.profit > 0 && (
            <div
              className="profit-bar-profit"
              style={{
                width: `${salePrice > 0 ? (result.profit / salePrice) * 100 : 0}%`,
              }}
            />
          )}
        </div>
        <div className="profit-bar-values">
          <span>{fmt(result.totalDeductions + result.totalProductCost)}</span>
          <span className={result.profit >= 0 ? 'text-green' : 'text-red'}>
            {fmt(result.profit)}
          </span>
        </div>
      </div>
    </div>
  );
}
