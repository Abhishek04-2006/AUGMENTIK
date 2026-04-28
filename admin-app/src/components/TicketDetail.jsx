import React, { useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { Badge, formatDate } from './common';

export default function TicketDetail({ ticket, onClose }) {
  const { agents, updateTicketStatus } = useQueue();
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const agent = ticket.assignedAgent ? agents.find(a => a.id === ticket.assignedAgent) : null;

  function handleStatus(newStatus) {
    setLoading(true);
    updateTicketStatus(ticket.id, newStatus, note);
    setTimeout(() => { setLoading(false); onClose(); }, 500);
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>Ticket #{ticket.id.slice(0, 8)}</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕ Close</button>
        </div>

        <div className="modal-body">
          <div className="field-row">
            <label>Status</label>
            <div className="val"><Badge value={ticket.status} /></div>
          </div>
          <div className="field-row">
            <label>Category</label>
            <div className="val"><Badge value={ticket.category} /></div>
          </div>
          <div className="field-row">
            <label>Priority</label>
            <div className="val"><Badge value={ticket.priority} /></div>
          </div>
          <div className="field-row">
            <label>Customer</label>
            <div className="val">{ticket.customerName} &lt;{ticket.customerEmail}&gt;</div>
          </div>
          <div className="field-row">
            <label>Issue</label>
            <div className="val" style={{ whiteSpace: 'pre-wrap' }}>{ticket.issue}</div>
          </div>
          <div className="field-row">
            <label>Assigned Agent</label>
            <div className="val">{agent ? agent.name : 'Unassigned'}</div>
          </div>
          <div className="field-row">
            <label>Created</label>
            <div className="val">{formatDate(ticket.createdAt)}</div>
          </div>
          {ticket.resolvedAt && (
            <div className="field-row">
              <label>Resolved</label>
              <div className="val">{formatDate(ticket.resolvedAt)}</div>
            </div>
          )}
          {ticket.resolutionNote && (
            <div className="field-row">
              <label>Resolution Note</label>
              <div className="val">{ticket.resolutionNote}</div>
            </div>
          )}

          <div className="field-row" style={{ marginTop: 20 }}>
            <label>History</label>
            <ul className="history-list">
              {[...ticket.history].reverse().map((h, i) => (
                <li key={i}>
                  <span className="history-time">{formatDate(h.timestamp)}</span>
                  <Badge value={h.status} />
                  <span style={{ marginLeft: 6, color: '#888' }}>by {h.by}</span>
                  {h.reason && <span style={{ marginLeft: 6, color: '#aaa' }}>({h.reason})</span>}
                </li>
              ))}
            </ul>
          </div>

          {(ticket.status === 'assigned' || ticket.status === 'in_progress') && (
            <div className="field-row" style={{ marginTop: 16 }}>
              <label>Resolution Note (optional)</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: 6, fontSize: 13, resize: 'vertical' }}
                placeholder="Enter resolution details..."
              />
            </div>
          )}
        </div>

        <div className="modal-footer">
          {ticket.status === 'assigned' && (
            <button className="btn btn-secondary" disabled={loading} onClick={() => handleStatus('in_progress')}>
              Mark In Progress
            </button>
          )}
          {(ticket.status === 'assigned' || ticket.status === 'in_progress') && (
            <button className="btn btn-primary" disabled={loading} onClick={() => handleStatus('resolved')}>
              Mark Resolved
            </button>
          )}
          {ticket.status === 'resolved' && (
            <button className="btn btn-secondary" disabled={loading} onClick={() => handleStatus('closed')}>
              Close Ticket
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
