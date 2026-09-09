// src/services/socketService.ts
import { io, Socket } from 'socket.io-client';
import { Session } from '@supabase/supabase-js';

// Definir la URL del servidor Socket.IO (debe estar en un archivo de entorno o configurada)
const SOCKET_SERVER_URL: string = process.env.EXPO_PUBLIC_SOCKET_SERVER_URL || 'http://localhost:3000'; // Ajusta según tu entorno

// Tipo para los eventos personalizados (ajústalos según tu backend)
interface SocketEvents {
  registerUser: (userId: string) => void;
  // Añade otros eventos según los emita tu backend (ej. 'receiveMessage', 'friendStatusUpdate')
}

// Tipo para las opciones de Socket.IO
interface SocketOptions {
  transports: string[];
  secure: boolean;
  reconnection: boolean;
  reconnectionAttempts: number;
  reconnectionDelay: number;
  reconnectionDelayMax: number;
  auth: {
    token: string;
    userId: string;
  };
}

/**
 * Inicializa y configura una conexión Socket.IO con autenticación basada en la sesión.
 * @param {Session | null} session - La sesión de Supabase para autenticación.
 * @returns {Socket | null} El socket conectado o null si la inicialización falla.
 */
export const initializeSocket = (session: Session | null): Socket | null => {
  // 🚨 Comprobamos que la sesión tenga el user.id
  if (!session || !session.user || !session.user.id || !SOCKET_SERVER_URL) {
    console.warn('🟡 Socket Init: Sesión incompleta o URL no definida.');
    return null;
  }

  const socketOptions: SocketOptions = {
    transports: ['websocket'],
    secure: SOCKET_SERVER_URL.startsWith('https://'),
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    auth: {
      token: session.access_token, // Tu backend puede usar esto si tienes un middleware
      userId: session.user.id, // Útil para el seguimiento en el servidor
    },
  };

  const socket: Socket = io(SOCKET_SERVER_URL, socketOptions);

  // 💡 Registramos explícitamente el usuario al conectar, como tu backend lo espera.
  socket.on('connect', () => {
    console.log(`✅ Socket conectado. Registrando usuario: ${session.user.id}`);
    socket.emit('registerUser', session.user.id);
  });

  socket.on('disconnect', (reason: string) => {
    console.log(`🔴 Socket desconectado. Razón: ${reason}`);
  });

  socket.on('connect_error', (err: Error) => {
    console.error(`❌ Socket Error: ${err.message}`);
  });

  return socket;
};