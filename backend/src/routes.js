const express = require('express');
const { tickets, agents } = require('./store');
const { getQueueSnapshot, createTicket, assignTicket, updateTicketStatus } = require('./queue');

const router = express.Router();

// GET /api/queue — full queue snapshot
router.get('/queue', (req, res) => {
  res.json(getQueueSnapshot());
});

// GET /api/tickets/:id — single ticket
router.get('/tickets/:id', (req, res) => {
  const ticket = tickets.get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  res.json(ticket);
});

// GET /api/agents — all agents
router.get('/agents', (req, res) => {
  res.json(Array.from(agents.values()));
});

// GET /api/health — server health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    tickets: tickets.size,
    agents: agents.size,
  });
});

module.exports = router;
