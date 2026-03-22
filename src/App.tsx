import { useState } from 'react';
import Sidebar from './components/Sidebar';
import CalculatorView from './components/CalculatorView';
import DashboardView from './components/DashboardView';
import ClientsView from './components/ClientsView';
import PlanningView from './components/PlanningView';
import type { ActiveView } from './types';
import './App.css';

export default function App() {
  const [view, setView] = useState<ActiveView>('calculator');

  return (
    <div className="app">
      <Sidebar active={view} onChange={setView} />
      <main className="main-content">
        {view === 'dashboard' && <DashboardView />}
        {view === 'clientes' && <ClientsView />}
        {view === 'calculator' && <CalculatorView />}
        {view === 'planning' && <PlanningView />}
      </main>
    </div>
  );
}
