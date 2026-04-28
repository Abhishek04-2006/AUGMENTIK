import React, { useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { Badge, formatDate } from '../components/common';
import TicketDetail from '../components/TicketDetail';

const STATUS_OPTIONS = ['all', 'open', 'assigned', 'in_progress', 'resolved', 'closed'];
const CATEGORY_OPTIONS = ['all', 'billing', 'technical', 'general', 'sales'];
const PRIORITY_OPTIONS = ['all', 'high', 'medium', 'low'];

export default function QueueView() {
  const { tickets, agents } = useQueue();
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = (tickets || []).filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!t.customerName.toLowerCase().includes(q) &&
          !t.customerEmail.toLowerCase().includes(q) &&
          !t.issue.toLowerCase().includes(q) &&
          !t.id.includes(q)) return false;
    }
    return true;
  });

  // Sort: open/assigned first, then by creation time
  const sorted = [...filtered].sort((a, b) => {
    const order = { open: 0, assigned: 1, in_progress: 2, resolved: 3, closed: 4 };
    const so = (order[a.status] ?? 5) - (order[b.status] ?? 5);
    if (so !== 0) return so;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });

  function agentName(agentId) {
    if (!agentId) return '—';
    const a = (agents || []).find(ag => ag.id === agentId);
    return a ? a.name : agentId.slice(0, 8);
  }

  return (
    <div className="page">
      <div className="page-title">Queue ({filtered.length} tickets)</div>

      <div className="table-wrap">
        <div className="table-header">
          <div className="filters">
            <select id="filter-status" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s === 'all' ? 'All Status' : s}</option>)}
            </select>
            <select id="filter-category" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
              {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
            </select>
            <select id="filter-priority" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
              {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p === 'all' ? 'All Priorities' : p}</option>)}
            </select>
            <input
              id="search-tickets"
              type="text"
              placeholder="Search tickets..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ minWidth: 180 }}
            />
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr className="empty-row"><td colSpan={8}>No tickets match your filters</td></tr>
            ) : sorted.map(t => (
              <tr key={t.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{t.id.slice(0, 8)}</td>
                <td>
                  <div style={{ fontWeight: 500 }}>{t.customerName}</div>
                  <div style={{ fontSize: 11, color: '#aaa' }}>{t.customerEmail}</div>
                </td>
                <td><Badge value={t.category} /></td>
                <td><Badge value={t.priority} /></td>
                <td><Badge value={t.status} /></td>
                <td style={{ fontSize: 12 }}>{agentName(t.assignedAgent)}</td>
                <td style={{ fontSize: 12, color: '#888' }}>{formatDate(t.createdAt)}</td>
                <td>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelected(t)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <TicketDetail
          ticket={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
