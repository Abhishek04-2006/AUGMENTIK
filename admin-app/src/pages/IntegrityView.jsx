import React from 'react';
import { useQueue } from '../context/QueueContext';
import { Badge, formatDate, timeAgo } from '../components/common';

export default function IntegrityView() {
  const { integrityReports, tickets } = useQueue();

  const openTickets = (tickets || []).filter(t => t.status === 'open');
  const assignedTickets = (tickets || []).filter(t => t.status === 'assigned');
  const stuckThreshold = 5 * 60 * 1000;
  const stuckTickets = assignedTickets.filter(t => Date.now() - new Date(t.updatedAt).getTime() > stuckThreshold);

  return (
    <div className="page">
      <div className="page-title">Queue Integrity Monitor</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="label">Open (Unassigned)</div>
          <div className="value" style={{ color: openTickets.length > 0 ? '#e67e22' : '#27ae60' }}>{openTickets.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Stuck Tickets (&gt;5 min)</div>
          <div className="value" style={{ color: stuckTickets.length > 0 ? '#e74c3c' : '#27ae60' }}>{stuckTickets.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Integrity Checks Run</div>
          <div className="value">{integrityReports.length}</div>
        </div>
      </div>

      {stuckTickets.length > 0 && (
        <div className="table-wrap" style={{ marginBottom: 20 }}>
          <div className="table-header">
            <h2>⚠ Stuck Tickets</h2>
          </div>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Category</th>
                <th>Status</th>
                <th>Waiting</th>
              </tr>
            </thead>
            <tbody>
              {stuckTickets.map(t => (
                <tr key={t.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{t.id.slice(0, 8)}</td>
                  <td>{t.customerName}</td>
                  <td><Badge value={t.category} /></td>
                  <td><Badge value={t.status} /></td>
                  <td style={{ color: '#e74c3c', fontWeight: 600 }}>
                    {Math.floor((Date.now() - new Date(t.updatedAt).getTime()) / 60000)} min
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="table-wrap">
        <div className="table-header">
          <h2>Integrity Check Log</h2>
        </div>
        {integrityReports.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: '#aaa' }}>
            No integrity actions taken yet. Checks run every 30 seconds.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Action</th>
                <th>Ticket ID</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {integrityReports.flatMap((report, ri) =>
                report.actions.map((action, ai) => (
                  <tr key={`${ri}-${ai}`}>
                    <td style={{ fontSize: 12, color: '#888' }}>{formatDate(report.timestamp)}</td>
                    <td>
                      <span style={{
                        fontWeight: 600,
                        color: action.type === 'requeued' ? '#e67e22' : action.type === 'reassigned' ? '#27ae60' : '#e74c3c'
                      }}>
                        {action.type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{action.ticketId?.slice(0, 8)}</td>
                    <td style={{ fontSize: 12, color: '#666' }}>
                      {action.reason || action.agentId?.slice(0, 8) || (action.minutesWaiting ? `${action.minutesWaiting} min` : '—')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
