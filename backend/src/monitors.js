const { agents, tickets } = require('./store');
const { requeueTicket, assignTicket, getQueueSnapshot } = require('./queue');

const HEARTBEAT_TIMEOUT_MS = 30000;  // 30 seconds → agent marked offline
const HEARTBEAT_CHECK_INTERVAL = 10000; // check every 10 seconds
const INTEGRITY_CHECK_INTERVAL = 30000; // check every 30 seconds
const STUCK_TICKET_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes

let io = null;

/**
 * Initialize heartbeat and integrity monitors
 * @param {SocketIO.Server} ioInstance
 */
function startMonitors(ioInstance) {
  io = ioInstance;

  // Heartbeat monitor: detect offline agents
  setInterval(() => {
    const now = Date.now();
    const offlineEvents = [];

    for (const agent of agents.values()) {
      if (agent.status === 'offline') continue;

      const lastSeenMs = agent.lastSeen ? new Date(agent.lastSeen).getTime() : 0;
      if (now - lastSeenMs > HEARTBEAT_TIMEOUT_MS) {
        agent.status = 'offline';
        agents.set(agent.id, agent);
        offlineEvents.push(agent);
        console.log(`[Heartbeat] Agent ${agent.name} (${agent.id}) went offline`);
      }
    }

    if (offlineEvents.length > 0) {
      io.emit('agent:status_changed', offlineEvents.map(a => ({
        agentId: a.id,
        name: a.name,
        status: 'offline',
      })));
    }
  }, HEARTBEAT_CHECK_INTERVAL);

  // Queue integrity monitor: re-queue orphaned/stuck tickets
  setInterval(() => {
    const now = Date.now();
    const actions = [];

    for (const ticket of tickets.values()) {
      if (ticket.status === 'open' || ticket.status === 'resolved' || ticket.status === 'closed') {
        continue;
      }

      // Ticket assigned to an offline agent → re-queue
      if (ticket.status === 'assigned' || ticket.status === 'in_progress') {
        if (ticket.assignedAgent) {
          const agent = agents.get(ticket.assignedAgent);
          if (!agent || agent.status === 'offline') {
            const requeued = requeueTicket(ticket.id, 'agent_offline');
            if (requeued) {
              actions.push({ type: 'requeued', ticketId: ticket.id, reason: 'agent_offline' });

              // Try to immediately assign to another agent
              const result = assignTicket(ticket.id);
              if (result && result.agent) {
                actions.push({ type: 'reassigned', ticketId: ticket.id, agentId: result.agent.id });
                io.emit('ticket:assigned', { ticket: result.ticket, agent: result.agent });
              }
            }
          }
        }

        // Ticket stuck in assigned > threshold
        const updatedMs = new Date(ticket.updatedAt).getTime();
        if (ticket.status === 'assigned' && now - updatedMs > STUCK_TICKET_THRESHOLD_MS) {
          actions.push({ type: 'stuck_warning', ticketId: ticket.id, minutesWaiting: Math.floor((now - updatedMs) / 60000) });
        }
      }
    }

    if (actions.length > 0) {
      console.log(`[Integrity] Actions: ${JSON.stringify(actions)}`);
      io.emit('queue:integrity_report', { timestamp: new Date().toISOString(), actions });
      // Always broadcast updated queue after integrity changes
      const snapshot = getQueueSnapshot();
      io.emit('queue:update', snapshot);
    }
  }, INTEGRITY_CHECK_INTERVAL);

  console.log('[Monitors] Heartbeat and integrity monitors started');
}

module.exports = { startMonitors };
