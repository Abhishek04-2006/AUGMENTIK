import React, { useState } from 'react';
import { QueueProvider, useQueue } from './context/QueueContext';
import Dashboard from './pages/Dashboard';
import QueueView from './pages/QueueView';
import AgentsPanel from './pages/AgentsPanel';
import IntegrityView from './pages/IntegrityView';

const PAGES = [
  { id: 'dashboard', label: 'Dashboard', icon: '⊞' },
  { id: 'queue',     label: 'Queue',     icon: '☰' },
  { id: 'agents',    label: 'Agents',    icon: '👤' },
  { id: 'integrity', label: 'Integrity', icon: '🛡' },
];

function AppInner() {
  const [page, setPage] = useState('dashboard');
  const { connected, stats, lastUpdate } = useQueue();

  const pageMap = {
    dashboard: <Dashboard />,
    queue:     <QueueView />,
    agents:    <AgentsPanel />,
    integrity: <IntegrityView />,
  };

  const currentPage = PAGES.find(p => p.id === page);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          Support Queue
          <span>Admin Console</span>
        </div>

        <nav>
          {PAGES.map(p => (
            <button
              key={p.id}
              id={`nav-${p.id}`}
              className={`nav-item${page === p.id ? ' active' : ''}`}
              onClick={() => setPage(p.id)}
            >
              <span className="nav-icon">{p.icon}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </nav>

        <div className="connection-status">
          <div className={`dot ${connected ? 'connected' : 'disconnected'}`} />
          <span>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <h1>{currentPage?.label}</h1>
          <div className="topbar-right">
            <span>Open: {stats?.open ?? 0}</span>
            <span>|</span>
            <span>Agents online: {stats?.agentsOnline ?? 0}</span>
          </div>
        </div>

        {pageMap[page]}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueueProvider>
      <AppInner />
    </QueueProvider>
  );
}
