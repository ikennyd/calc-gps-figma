import { TrendingUp, ShoppingCart, Target, DollarSign } from 'lucide-react';

const MOCK_STATS = [
  { label: 'Receita Total', value: 'R$ 48.320', change: '+12.4%', positive: true, Icon: DollarSign },
  { label: 'Pedidos', value: '1.284', change: '+8.1%', positive: true, Icon: ShoppingCart },
  { label: 'Margem Média', value: '22.3%', change: '+1.2pp', positive: true, Icon: Target },
  { label: 'ROI Médio', value: '38.5%', change: '+3.8pp', positive: true, Icon: TrendingUp },
];

export default function DashboardView() {
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Visão geral do desempenho</p>
        </div>
      </div>

      <div className="stats-grid">
        {MOCK_STATS.map(({ label, value, change, positive, Icon }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon">
              <Icon size={20} />
            </div>
            <div className="stat-body">
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
              <div className={`stat-change ${positive ? 'text-green' : 'text-red'}`}>
                {change} vs mês anterior
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 className="card-title">Em breve</h2>
        <p className="card-sub">
          Gráficos de evolução, funil de conversão e análise por plataforma estarão disponíveis
          aqui.
        </p>
        <div className="coming-soon-placeholder">
          <TrendingUp size={48} opacity={0.2} />
          <p>Analytics em desenvolvimento</p>
        </div>
      </div>
    </div>
  );
}
