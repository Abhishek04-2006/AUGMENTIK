import { io } from 'socket.io-client';

// For local dev: use your machine's LAN IP if testing on physical device
// e.g. 'http://192.168.1.100:4000'
// For production: set EXPO_PUBLIC_BACKEND_URL in eas.json / app config
const BACKEND_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL ||
  'https://augmentiksupport-queue-backend.onrender.com';

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(BACKEND_URL, {
      autoConnect: true,
      reconnection: true,
      transports: ['websocket'],
    });
  }
  return socket;
}
