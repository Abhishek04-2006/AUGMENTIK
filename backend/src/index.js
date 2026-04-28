const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const routes = require('./routes');
const { registerSocketHandlers } = require('./socketHandlers');
const { startMonitors } = require('./monitors');

const PORT = process.env.PORT || 4000;

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// REST routes
app.use('/api', routes);

// Socket.io handlers
registerSocketHandlers(io);

// Start background monitors (heartbeat + integrity)
startMonitors(io);

httpServer.listen(PORT, () => {
  console.log(`[Server] Support Queue Backend running on http://localhost:${PORT}`);
  console.log(`[Server] Socket.io ready`);
});
