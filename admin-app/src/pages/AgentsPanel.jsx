import React, { useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { Badge, timeAgo } from '../components/common';

export default function AgentsPanel() {
  const { agents, tickets } = useQueue();
  const [filterStatus, setFilterStatus] = useState('all');

  const filtered = (agents || []).filter(a => {
    if (filterStatus !== 'all' && a.status !== filterStatus) return false;
    return true;
  });

  function getAgentTickets(agentId) {
    return (tickets || []).filter(t => t.assignedAgent === agentId && t.status !== 'resolved' && t.status !== 'closed');
  }

  return (
    <div className="page">
      <div className="page-title">Agents ({agents?.length ?? 0} total)</div>

      <div style={{ marginBottom: 16 }}>
        <div className="filters">
          <select
            id="agent-filter-status"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="online">Online</option>
            <option value="busy">Busy</option>
            <option value="offline">Offline</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ color: '#aaa', padding: 30, textAlign: 'center' }}>
          No agents registered yet. Agents join by connecting from the customer/agent app.
        </div>
      ) : (
        <div className="agents-grid">
          {filtered.map(agent => {
            const activeTickets = getAgentTickets(agent.id);
            return (
              <div className="agent-card" key={agent.id}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div className="agent-name">{agent.name}</div>
                  <Badge value={agent.status} />
                </div>

                <div className="agent-meta">
                  ID: <code style={{ fontSize: 11 }}>{agent.id.slice(0, 8)}</code>
                </div>

                <div className="agent-specs">
                  {(agent.specializations || []).map(s => (
                    <Badge key={s} value={s} />
                  ))}
                </div>

                <div style={{ fontSize: 12, color: '#666', marginBottom: 10 }}>
                  Capacity: {agent.currentTickets?.length ?? 0} / {agent.maxTickets} tickets
                </div>

                {activeTickets.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 4, textTransform: 'uppercase' }}>Active Tickets</div>
                    {activeTickets.map(t => (
                      <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginBottom: 4 }}>
                        <code style={{ fontSize: 11, color: '#888' }}>{t.id.slice(0, 8)}</code>
                        <Badge value={t.category} />
                        <Badge value={t.status} />
                      </div>
                    ))}
                  </div>
                )}

                <div className="agent-footer">
                  <span className="heartbeat-label">
                    Last seen: {timeAgo(agent.lastSeen)}
                  </span>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: agent.status === 'offline' ? '#e74c3c' : agent.status === 'busy' ? '#e67e22' : '#27ae60',
                    display: 'inline-block'
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
