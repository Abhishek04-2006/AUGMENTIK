import React from 'react';
import { useQueue } from '../context/QueueContext';
import { StatCard, Badge, formatDate, timeAgo } from '../components/common';

export default function Dashboard() {
  const { stats, tickets, agents, integrityReports, lastUpdate } = useQueue();

  const recentTickets = [...(tickets || [])].reverse().slice(0, 5);
  const onlineAgents = (agents || []).filter(a => a.status !== 'offline');

  return (
    <div className="page">
      <div className="page-title">Dashboard</div>

      <div className="stats-grid">
        <StatCard label="Total Tickets" value={stats.total ?? 0} />
        <StatCard label="Open" value={stats.open ?? 0} variant="highlight" />
        <StatCard label="Assigned" value={stats.assigned ?? 0} variant="warn" />
        <StatCard label="In Progress" value={stats.inProgress ?? 0} variant="warn" />
        <StatCard label="Resolved" value={stats.resolved ?? 0} variant="ok" />
        <StatCard label="Agents Online" value={stats.agentsOnline ?? 0} variant="ok" />
        <StatCard label="Agents Busy" value={stats.agentsBusy ?? 0} variant="warn" />
      </div>

      {integrityReports.length > 0 && (
        <div className="integrity-banner">
          <strong>⚠ Queue Integrity:</strong>{' '}
          Last check at {formatDate(integrityReports[0].timestamp)} —{' '}
          {integrityReports[0].actions.map((a, i) => (
            <span key={i}>{a.type.replace('_', ' ')} ticket {a.ticketId.slice(0, 8)}{i < integrityReports[0].actions.length - 1 ? ', ' : ''}</span>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, flexWrap: 'wrap' }}>
        <div className="table-wrap">
          <div className="table-header">
            <h2>Recent Tickets</h2>
            {lastUpdate && <span style={{ fontSize: 11, color: '#aaa' }}>Updated {timeAgo(lastUpdate)}</span>}
          </div>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Category</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {recentTickets.length === 0 ? (
                <tr className="empty-row"><td colSpan={5}>No tickets yet</td></tr>
              ) : recentTickets.map(t => (
                <tr key={t.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{t.id.slice(0, 8)}</td>
                  <td>{t.customerName}</td>
                  <td><Badge value={t.category} /></td>
                  <td><Badge value={t.status} /></td>
                  <td style={{ fontSize: 12, color: '#888' }}>{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-wrap">
          <div className="table-header">
            <h2>Active Agents</h2>
          </div>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Tickets</th>
                <th>Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {onlineAgents.length === 0 ? (
                <tr className="empty-row"><td colSpan={4}>No agents online</td></tr>
              ) : onlineAgents.map(a => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td><Badge value={a.status} /></td>
                  <td>{a.currentTickets?.length ?? 0}/{a.maxTickets}</td>
                  <td style={{ fontSize: 11, color: '#aaa' }}>{timeAgo(a.lastSeen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
