// src/hooks/useSocket.js
import { useEffect, useState, useMemo } from 'react';
import io from 'socket.io-client';

// ⚠️ Usamos el valor que se debe inyectar (por ejemplo, desde .env)
const SERVER_URL = 'https://apichatea.mbtech.work:4002'; 

export const useSocket = ({ session, userProfile }) => {
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [onlineStatuses, setOnlineStatuses] = useState({}); 

    const memoizedSocket = useMemo(() => {
        if (!session) return null;

        return io(SERVER_URL, {
            transports: ['websocket'],
            autoConnect: false,
            secure: true,
            upgrade: true,
            reconnection: true, 
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
        });
    }, [session?.user?.id]); 

    // ----------------------------------------------------
    // EFECTO PRINCIPAL: Conexión, Listeners y Lógica de Registro
    // ----------------------------------------------------
    useEffect(() => {
        // 🚨 LOG CRÍTICO 1: Indica cuándo se ejecuta el hook por dependencias
        console.log(`[SOCKET HOOK] 🔄 Ejecutando efecto. Perfil ID: ${userProfile?.id || 'null'}. Socket existe: ${!!memoizedSocket}`);
        
        if (!memoizedSocket) {
            setIsConnected(false);
            setSocket(null);
            return;
        }

        setSocket(memoizedSocket);
        
        // 1. Conexión controlada
        if (!memoizedSocket.connected) { 
            console.log(`[SOCKET HOOK] 🚀 Intentando CONECTAR a: ${SERVER_URL}`);
            memoizedSocket.connect();
        }


        // FUNCIÓN DE REGISTRO CENTRALIZADA
        const registerUser = () => {
            if (userProfile?.id && memoizedSocket.connected) {
                console.log(`🚀 Emitiendo 'registerUser': ${userProfile.id}`);
                memoizedSocket.emit('registerUser', userProfile.id);
            } else {
                 // Este log puede aparecer si el perfil se carga tarde, pero no es un error
                 console.log("🟡 Retrasando registro: userProfile o socket no listos (esperando 'connect').");
            }
        }
        
        // 2. HANDLERS GLOBALES
        const handleConnect = () => {
            // 🚨 LOG CRÍTICO 2: Confirma conexión y registra usuario
            console.log('✅ Socket CONECTADO. ID:', memoizedSocket.id);
            setIsConnected(true);
            registerUser(); 
        };

        const handleDisconnect = () => {
            console.log('❌ Socket DESCONECTADO.');
            setIsConnected(false);
        };

        const handleReconnect = () => {
            console.log('🔄 Socket RECONECTADO.');
            registerUser(); 
        };
        
        // 3. HANDLERS DE ESTADO DE AMIGOS y LLAMADAS
        const handleInitialOnlineFriends = (friendStatuses) => {
            console.log('👥 Estado inicial de AMIGOS recibido:', friendStatuses);
            setOnlineStatuses(friendStatuses); 
        };

        const handleFriendStatusUpdate = (data) => {
            const { userId, isOnline } = data;
            console.log(`📡 Actualización de amigo: ${userId} está ${isOnline ? 'ONLINE' : 'OFFLINE'}`);
            setOnlineStatuses(prev => ({ ...prev, [userId]: isOnline }));
        };

        const handleCheckActiveCalls = ({ activeCall }) => {
            if (activeCall) {
                console.log(`📞 Llamada activa detectada: ${activeCall.callId}`);
            }
        };

        // 4. SUSCRIPCIÓN DE EVENTOS
        memoizedSocket.on('connect', handleConnect);
        memoizedSocket.on('disconnect', handleDisconnect);
        memoizedSocket.on('reconnect', handleReconnect);
        memoizedSocket.on('initialOnlineFriends', handleInitialOnlineFriends);
        memoizedSocket.on('friendStatusUpdate', handleFriendStatusUpdate);
        memoizedSocket.on('checkActiveCalls', handleCheckActiveCalls);

        // 5. DISPARADOR DE REGISTRO (CRÍTICO)
        // Llama a registerUser() para manejar el caso donde userProfile se carga tarde.
        registerUser(); 
        
        // 6. LIMPIEZA
        return () => {
            console.log("🧹 Limpiando oyentes del socket.");
            memoizedSocket.off('connect', handleConnect);
            memoizedSocket.off('disconnect', handleDisconnect);
            memoizedSocket.off('reconnect', handleReconnect);
            memoizedSocket.off('initialOnlineFriends', handleInitialOnlineFriends);
            memoizedSocket.off('friendStatusUpdate', handleFriendStatusUpdate);
            memoizedSocket.off('checkActiveCalls', handleCheckActiveCalls);

            if (!session) {
                memoizedSocket.disconnect(); 
            }
        };
    }, [memoizedSocket, session, userProfile?.id]); 

    // ----------------------------------------------------
    // EXPOSICIÓN DE FUNCIONALIDADES
    // ----------------------------------------------------
    return {
        socket,
        isConnected,
        onlineStatuses,
        emit: (event, data, callback) => {
            if (socket && isConnected) {
                socket.emit(event, data, callback);
            } else {
                console.warn(`Socket no conectado. No se pudo emitir evento: ${event}`);
            }
        }
    };
};