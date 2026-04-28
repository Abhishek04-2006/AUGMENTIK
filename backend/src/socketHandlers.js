const { v4: uuidv4 } = require('uuid');
const { agents, customers } = require('./store');
const {
  createTicket,
  assignTicket,
  updateTicketStatus,
  getQueueSnapshot,
} = require('./queue');

/**
 * Register all Socket.io event handlers
 * @param {SocketIO.Server} io
 */
function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Send full queue snapshot on connect
    socket.emit('queue:update', getQueueSnapshot());

    // ─────────────────────────────────────────────
    // CUSTOMER: register session
    // ─────────────────────────────────────────────
    socket.on('customer:register', ({ customerId }) => {
      const id = customerId || uuidv4();
      customers.set(id, { socketId: socket.id, customerId: id });
      socket.customerId = id;
      socket.role = 'customer';
      socket.emit('customer:registered', { customerId: id });
      console.log(`[Socket] Customer registered: ${id}`);
    });

    // ─────────────────────────────────────────────
    // CUSTOMER: create a new support ticket
    // ─────────────────────────────────────────────
    socket.on('ticket:create', (data) => {
      const { customerId, customerName, customerEmail, category, issue, priority } = data;

      const ticket = createTicket({ customerId, customerName, customerEmail, category, issue, priority });
      console.log(`[Queue] Ticket created: ${ticket.id} (${category})`);

      // Confirm to customer
      socket.emit('ticket:created', { ticket });

      // Try to auto-assign
      const result = assignTicket(ticket.id);
      const snapshot = getQueueSnapshot();

      if (result && result.agent) {
        console.log(`[Queue] Ticket ${ticket.id} assigned to agent ${result.agent.name}`);
        io.emit('ticket:assigned', { ticket: result.ticket, agent: result.agent });
      }

      // Broadcast updated queue to everyone
      io.emit('queue:update', snapshot);
    });

    // ─────────────────────────────────────────────
    // AGENT: register with specializations
    // ─────────────────────────────────────────────
    socket.on('agent:register', ({ agentId, name, specializations, maxTickets }) => {
      const id = agentId || uuidv4();
      const now = new Date().toISOString();

      // If agent already exists, update socket and status
      const existing = agents.get(id);
      const agent = existing
        ? { ...existing, socketId: socket.id, status: 'online', lastSeen: now }
        : {
            id,
            name: name || `Agent-${id.slice(0, 4)}`,
            specializations: specializations || ['general'],
            status: 'online',
            currentTickets: [],
            maxTickets: maxTickets || 3,
            lastSeen: now,
            socketId: socket.id,
          };

      agents.set(id, agent);
      socket.agentId = id;
      socket.role = 'agent';

      socket.emit('agent:registered', { agent });
      io.emit('agent:status_changed', [{ agentId: id, name: agent.name, status: 'online' }]);
      io.emit('queue:update', getQueueSnapshot());
      console.log(`[Socket] Agent registered: ${agent.name} (${id})`);
    });

    // ─────────────────────────────────────────────
    // AGENT: heartbeat ping
    // ─────────────────────────────────────────────
    socket.on('agent:heartbeat', ({ agentId }) => {
      const agent = agents.get(agentId);
      if (agent) {
        agent.lastSeen = new Date().toISOString();
        agents.set(agentId, agent);
      }
    });

    // ─────────────────────────────────────────────
    // AGENT: claim (manually pick) a ticket
    // ─────────────────────────────────────────────
    socket.on('ticket:claim', ({ agentId, ticketId }) => {
      const ticket = require('./store').tickets.get(ticketId);
      const agent = agents.get(agentId);

      if (!ticket || !agent) {
        socket.emit('error', { message: 'Ticket or agent not found' });
        return;
      }
      if (ticket.status !== 'open') {
        socket.emit('error', { message: 'Ticket is not open' });
        return;
      }
      if (agent.currentTickets.length >= agent.maxTickets) {
        socket.emit('error', { message: 'Agent is at capacity' });
        return;
      }

      const now = new Date().toISOString();
      ticket.status = 'assigned';
      ticket.assignedAgent = agentId;
      ticket.updatedAt = now;
      ticket.history.push({ status: 'assigned', timestamp: now, by: agentId });

      agent.currentTickets.push(ticketId);
      if (agent.currentTickets.length >= agent.maxTickets) agent.status = 'busy';

      require('./store').tickets.set(ticketId, ticket);
      agents.set(agentId, agent);

      io.emit('ticket:assigned', { ticket, agent });
      io.emit('queue:update', getQueueSnapshot());
    });

    // ─────────────────────────────────────────────
    // AGENT: update ticket status (in_progress, resolved, closed)
    // ─────────────────────────────────────────────
    socket.on('ticket:update_status', ({ agentId, ticketId, status, resolutionNote }) => {
      const validStatuses = ['in_progress', 'resolved', 'closed'];
      if (!validStatuses.includes(status)) {
        socket.emit('error', { message: 'Invalid status' });
        return;
      }

      const updated = updateTicketStatus(ticketId, status, agentId, resolutionNote);
      if (!updated) {
        socket.emit('error', { message: 'Ticket not found' });
        return;
      }

      console.log(`[Queue] Ticket ${ticketId} → ${status} by agent ${agentId}`);
      io.emit('ticket:status_changed', { ticket: updated });
      io.emit('queue:update', getQueueSnapshot());
    });

    // ─────────────────────────────────────────────
    // ADMIN: request full queue refresh
    // ─────────────────────────────────────────────
    socket.on('admin:request_snapshot', () => {
      socket.emit('queue:update', getQueueSnapshot());
    });

    // ─────────────────────────────────────────────
    // Disconnect handling
    // ─────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);

      if (socket.role === 'agent' && socket.agentId) {
        const agent = agents.get(socket.agentId);
        if (agent) {
          // Don't mark offline immediately — heartbeat monitor will handle after timeout
          // But update socketId to null so we know they're disconnected
          agent.socketId = null;
          agents.set(socket.agentId, agent);
        }
      }

      if (socket.role === 'customer' && socket.customerId) {
        const customer = customers.get(socket.customerId);
        if (customer) {
          customer.socketId = null;
          customers.set(socket.customerId, customer);
        }
      }
    });
  });
}

module.exports = { registerSocketHandlers };
