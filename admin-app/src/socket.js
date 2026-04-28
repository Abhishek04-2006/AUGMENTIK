import { io } from 'socket.io-client';

// In production: set VITE_BACKEND_URL in Vercel environment variables
// e.g. https://support-queue-backend.onrender.com
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(BACKEND_URL, { autoConnect: true, reconnection: true });
  }
  return socket;
}
