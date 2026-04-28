// In-memory data stores
const tickets = new Map();   // ticketId -> ticket object
const agents = new Map();    // agentId -> agent object
const customers = new Map(); // customerId -> customer session info

module.exports = { tickets, agents, customers };
