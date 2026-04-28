import React, { createContext, useContext, useEffect, useRef, useReducer } from 'react';
import { getSocket } from '../socket';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Simple in-memory fallback since we're not adding AsyncStorage as a dep
const SESSION_KEY = 'customer_id';

const CustomerContext = createContext(null);

const initialState = {
  customerId: null,
  connected: false,
  activeTicket: null,
  ticketHistory: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_CUSTOMER_ID':
      return { ...state, customerId: action.payload };
    case 'CONNECTED':
      return { ...state, connected: true };
    case 'DISCONNECTED':
      return { ...state, connected: false };
    case 'TICKET_CREATED':
      return {
        ...state,
        activeTicket: action.payload,
        ticketHistory: [action.payload, ...state.ticketHistory.filter(t => t.id !== action.payload.id)],
      };
    case 'TICKET_STATUS_CHANGED': {
      const updated = action.payload.ticket;
      const newHistory = state.ticketHistory.map(t => t.id === updated.id ? updated : t);
      const newActive = state.activeTicket?.id === updated.id ? updated : state.activeTicket;
      return { ...state, activeTicket: newActive, ticketHistory: newHistory };
    }
    case 'TICKET_ASSIGNED': {
      const updated = action.payload.ticket;
      if (updated.customerId !== state.customerId) return state;
      const newHistory = state.ticketHistory.map(t => t.id === updated.id ? updated : t);
      const newActive = state.activeTicket?.id === updated.id ? updated : state.activeTicket;
      return { ...state, activeTicket: newActive, ticketHistory: newHistory };
    }
    case 'QUEUE_UPDATE': {
      // Sync our tickets from global queue
      const { tickets } = action.payload;
      const myTickets = tickets.filter(t => t.customerId === state.customerId);
      if (myTickets.length === 0) return state;
      const latestActive = myTickets.find(t => t.id === state.activeTicket?.id) || myTickets[0];
      return { ...state, activeTicket: latestActive, ticketHistory: myTickets };
    }
    default:
      return state;
  }
}

// Simple uuid generator (no external dep)
function generateId() {
  return 'cust-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function CustomerProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const socketRef = useRef(null);
  const customerIdRef = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    // Load or generate customer ID
    let storedId = null;
    try {
      storedId = localStorage.getItem(SESSION_KEY);
    } catch (_) {}

    const customerId = storedId || generateId();
    customerIdRef.current = customerId;

    try { localStorage.setItem(SESSION_KEY, customerId); } catch (_) {}

    dispatch({ type: 'SET_CUSTOMER_ID', payload: customerId });

    socket.on('connect', () => {
      dispatch({ type: 'CONNECTED' });
      socket.emit('customer:register', { customerId });
    });

    socket.on('disconnect', () => dispatch({ type: 'DISCONNECTED' }));

    socket.on('ticket:created', ({ ticket }) => {
      if (ticket.customerId === customerId) {
        dispatch({ type: 'TICKET_CREATED', payload: ticket });
      }
    });

    socket.on('ticket:status_changed', (payload) => {
      dispatch({ type: 'TICKET_STATUS_CHANGED', payload });
    });

    socket.on('ticket:assigned', (payload) => {
      dispatch({ type: 'TICKET_ASSIGNED', payload });
    });

    socket.on('queue:update', (payload) => {
      dispatch({ type: 'QUEUE_UPDATE', payload });
    });

    // Auto-connect
    if (!socket.connected) socket.connect();

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('ticket:created');
      socket.off('ticket:status_changed');
      socket.off('ticket:assigned');
      socket.off('queue:update');
    };
  }, []);

  function submitTicket({ customerName, customerEmail, category, issue, priority }) {
    socketRef.current.emit('ticket:create', {
      customerId: state.customerId,
      customerName,
      customerEmail,
      category,
      issue,
      priority: priority || 'medium',
    });
  }

  return (
    <CustomerContext.Provider value={{ ...state, submitTicket }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  return useContext(CustomerContext);
}
