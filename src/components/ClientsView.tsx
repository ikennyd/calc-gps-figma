import { Users, Plus } from 'lucide-react';

export default function ClientsView() {
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-sub">Gerenciamento de clientes GPS</p>
        </div>
        <button className="btn-primary">
          <Plus size={16} /> Novo Cliente
        </button>
      </div>

      <div className="card">
        <div className="coming-soon-placeholder">
          <Users size={48} opacity={0.2} />
          <p>Gestão de clientes em desenvolvimento</p>
          <p className="card-sub">Cadastre clientes e acompanhe métricas individuais por plataforma.</p>
        </div>
      </div>
    </div>
  );
}
