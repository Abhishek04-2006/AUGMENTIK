# Real-Time Intelligent Support Queue System

A full-stack real-time support ticket system with customer mobile app, admin web dashboard, and a live backend.

## Project Structure

```
AUGMENTIK/
├── backend/         # Node.js + Express + Socket.io  (port 4000)
├── admin-app/       # React + Vite web admin         (port 3000)
└── customer-app/    # React Native + Expo mobile app
```

---

## Quick Start

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```
Server runs at **http://localhost:4000**

### 2. Start the Admin Web App
```bash
cd admin-app
npm install
npm run dev
```
Open **http://localhost:3000**

### 3. Start the Customer Mobile App
```bash
cd customer-app
npm install
npx expo start
```
- Press `w` to open in browser
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Scan QR code with Expo Go app (physical device)

> ⚠️ For physical device testing, edit `customer-app/src/socket.js` and replace `localhost` with your machine's LAN IP address.

---

## Features

### Backend
- **Ticket Management** — Create, assign, update, resolve, close tickets
- **Agent Specialization Routing** — Auto-assigns tickets to specialist agents (billing/technical/general/sales)
- **Heartbeat Monitoring** — Agents send pings every 15s; server marks offline after 30s
- **Queue Integrity** — Every 30s: re-queues orphaned tickets from offline agents, warns on stuck tickets (>5 min)
- **REST API** — `GET /api/queue`, `/api/tickets/:id`, `/api/agents`, `/api/health`

### Admin Web App (React)
| Page | Description |
|------|-------------|
| Dashboard | Live stats: total, open, assigned, in-progress, resolved, agents |
| Queue | Full ticket table with filters (status, category, priority, search) |
| Agents | Agent cards with specializations, capacity, last heartbeat |
| Integrity | Stuck ticket warnings, re-queue log, integrity check history |

### Customer App (React Native)
| Screen | Description |
|--------|-------------|
| Submit Request | Form with name, email, category picker, priority, issue description |
| Ticket Status | Real-time step tracker (open → assigned → in_progress → resolved) |
| My Tickets | Full ticket history with status and resolution info |

---

## Socket.io Event Reference

| Event | Direction | Description |
|-------|-----------|-------------|
| `queue:update` | Server → All | Full queue snapshot |
| `ticket:created` | Server → Customer | Ticket confirmed |
| `ticket:assigned` | Server → All | Ticket routed to agent |
| `ticket:status_changed` | Server → All | Status updated |
| `agent:status_changed` | Server → All | Agent went online/offline/busy |
| `queue:integrity_report` | Server → All | Integrity check results |
| `ticket:create` | Customer → Server | Submit new ticket |
| `agent:register` | Agent → Server | Register with specializations |
| `agent:heartbeat` | Agent → Server | Keep-alive ping |
| `ticket:claim` | Agent → Server | Manually claim an open ticket |
| `ticket:update_status` | Agent → Server | Change ticket status |
| `admin:request_snapshot` | Admin → Server | Request fresh queue state |
