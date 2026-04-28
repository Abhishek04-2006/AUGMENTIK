const { v4: uuidv4 } = require('uuid');
const { tickets, agents } = require('./store');

/**
 * Agent Specialization Routing
 * Finds the best available agent for a given ticket category.
 * Priority: specialist with fewest tickets → generalist → null
 */
function findBestAgent(category) {
  let best = null;
  let minLoad = Infinity;

  for (const agent of agents.values()) {
    if (agent.status === 'offline') continue;
    if (agent.currentTickets.length >= agent.maxTickets) continue;

    const isSpecialist = agent.specializations.includes(category);
    const isGeneralist = agent.specializations.includes('general');

    if (isSpecialist) {
      if (agent.currentTickets.length < minLoad) {
        minLoad = agent.currentTickets.length;
        best = agent;
      }
    }
  }

  // If no specialist found, try any available agent
  if (!best) {
    for (const agent of agents.values()) {
      if (agent.status === 'offline') continue;
      if (agent.currentTickets.length >= agent.maxTickets) continue;
      if (agent.currentTickets.length < minLoad) {
        minLoad = agent.currentTickets.length;
        best = agent;
      }
    }
  }

  return best;
}

/**
 * Create a new ticket
 */
function createTicket({ customerId, customerName, customerEmail, category, issue, priority }) {
  const id = uuidv4();
  const now = new Date().toISOString();

  const ticket = {
    id,
    customerId,
    customerName,
    customerEmail,
    category: category || 'general',
    issue,
    status: 'open',
    priority: priority || 'medium',
    assignedAgent: null,
    createdAt: now,
    updatedAt: now,
    resolvedAt: null,
    resolutionNote: null,
    history: [{ status: 'open', timestamp: now, by: 'system' }],
  };

  tickets.set(id, ticket);
  return ticket;
}

/**
 * Assign a ticket to the best available agent
 * Returns { ticket, agent } or { ticket, agent: null } if no agent available
 */
function assignTicket(ticketId) {
  const ticket = tickets.get(ticketId);
  if (!ticket) return null;
  if (ticket.status !== 'open') return { ticket, agent: null };

  const agent = findBestAgent(ticket.category);
  if (!agent) return { ticket, agent: null };

  const now = new Date().toISOString();
  ticket.status = 'assigned';
  ticket.assignedAgent = agent.id;
  ticket.updatedAt = now;
  ticket.history.push({ status: 'assigned', timestamp: now, by: agent.id });

  agent.currentTickets.push(ticketId);
  if (agent.currentTickets.length >= agent.maxTickets) {
    agent.status = 'busy';
  }

  tickets.set(ticket.id, ticket);
  agents.set(agent.id, agent);

  return { ticket, agent };
}

/**
 * Update ticket status manually
 */
function updateTicketStatus(ticketId, newStatus, byAgentId, resolutionNote) {
  const ticket = tickets.get(ticketId);
  if (!ticket) return null;

  const now = new Date().toISOString();
  ticket.status = newStatus;
  ticket.updatedAt = now;
  ticket.history.push({ status: newStatus, timestamp: now, by: byAgentId || 'system' });

  if (newStatus === 'resolved' || newStatus === 'closed') {
    ticket.resolvedAt = now;
    ticket.resolutionNote = resolutionNote || null;

    // Free the agent
    if (ticket.assignedAgent) {
      const agent = agents.get(ticket.assignedAgent);
      if (agent) {
        agent.currentTickets = agent.currentTickets.filter(id => id !== ticketId);
        if (agent.status === 'busy' && agent.currentTickets.length < agent.maxTickets) {
          agent.status = 'online';
        }
        agents.set(agent.id, agent);
      }
    }
  }

  tickets.set(ticket.id, ticket);
  return ticket;
}

/**
 * Re-queue a ticket (remove assignment and set back to open)
 */
function requeueTicket(ticketId, reason) {
  const ticket = tickets.get(ticketId);
  if (!ticket) return null;

  const now = new Date().toISOString();

  // Remove from assigned agent
  if (ticket.assignedAgent) {
    const agent = agents.get(ticket.assignedAgent);
    if (agent) {
      agent.currentTickets = agent.currentTickets.filter(id => id !== ticketId);
      if (agent.status === 'busy') agent.status = 'online';
      agents.set(agent.id, agent);
    }
  }

  ticket.status = 'open';
  ticket.assignedAgent = null;
  ticket.updatedAt = now;
  ticket.history.push({ status: 'open', timestamp: now, by: 'system', reason });
  tickets.set(ticket.id, ticket);

  return ticket;
}

/**
 * Get full queue snapshot
 */
function getQueueSnapshot() {
  const allTickets = Array.from(tickets.values()).sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );
  const allAgents = Array.from(agents.values());

  const stats = {
    total: allTickets.length,
    open: allTickets.filter(t => t.status === 'open').length,
    assigned: allTickets.filter(t => t.status === 'assigned').length,
    inProgress: allTickets.filter(t => t.status === 'in_progress').length,
    resolved: allTickets.filter(t => t.status === 'resolved').length,
    closed: allTickets.filter(t => t.status === 'closed').length,
    agentsOnline: allAgents.filter(a => a.status !== 'offline').length,
    agentsBusy: allAgents.filter(a => a.status === 'busy').length,
  };

  return { tickets: allTickets, agents: allAgents, stats };
}

module.exports = {
  createTicket,
  assignTicket,
  updateTicketStatus,
  requeueTicket,
  findBestAgent,
  getQueueSnapshot,
};
