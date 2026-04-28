import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { getSocket } from '../socket';

const QueueContext = createContext(null);

const initialState = {
  tickets: [],
  agents: [],
  stats: {},
  connected: false,
  integrityReports: [],
  lastUpdate: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'CONNECTED':
      return { ...state, connected: true };
    case 'DISCONNECTED':
      return { ...state, connected: false };
    case 'QUEUE_UPDATE':
      return {
        ...state,
        tickets: action.payload.tickets,
        agents: action.payload.agents,
        stats: action.payload.stats,
        lastUpdate: new Date().toISOString(),
      };
    case 'AGENT_STATUS_CHANGED': {
      const changes = action.payload; // array of { agentId, name, status }
      const updatedAgents = state.agents.map(a => {
        const change = changes.find(c => c.agentId === a.id);
        return change ? { ...a, status: change.status } : a;
      });
      return { ...state, agents: updatedAgents };
    }
    case 'TICKET_STATUS_CHANGED': {
      const updated = action.payload.ticket;
      const updatedTickets = state.tickets.map(t => (t.id === updated.id ? updated : t));
      return { ...state, tickets: updatedTickets };
    }
    case 'INTEGRITY_REPORT':
      return {
        ...state,
        integrityReports: [action.payload, ...state.integrityReports].slice(0, 10),
      };
    default:
      return state;
  }
}

export function QueueProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      dispatch({ type: 'CONNECTED' });
      socket.emit('admin:request_snapshot');
    });

    socket.on('disconnect', () => dispatch({ type: 'DISCONNECTED' }));

    socket.on('queue:update', (payload) =>
      dispatch({ type: 'QUEUE_UPDATE', payload })
    );

    socket.on('agent:status_changed', (payload) =>
      dispatch({ type: 'AGENT_STATUS_CHANGED', payload })
    );

    socket.on('ticket:status_changed', (payload) =>
      dispatch({ type: 'TICKET_STATUS_CHANGED', payload })
    );

    socket.on('ticket:assigned', () => {
      // Full snapshot already comes with queue:update, no action needed here
    });

    socket.on('queue:integrity_report', (payload) =>
      dispatch({ type: 'INTEGRITY_REPORT', payload })
    );

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('queue:update');
      socket.off('agent:status_changed');
      socket.off('ticket:status_changed');
      socket.off('ticket:assigned');
      socket.off('queue:integrity_report');
    };
  }, []);

  const updateTicketStatus = (ticketId, status, resolutionNote) => {
    socketRef.current.emit('ticket:update_status', {
      agentId: 'admin',
      ticketId,
      status,
      resolutionNote,
    });
  };

  const claimTicket = (agentId, ticketId) => {
    socketRef.current.emit('ticket:claim', { agentId, ticketId });
  };

  return (
    <QueueContext.Provider value={{ ...state, updateTicketStatus, claimTicket }}>
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  return useContext(QueueContext);
}
