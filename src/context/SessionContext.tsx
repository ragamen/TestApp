// src/context/SessionContext.js

import React, { createContext, useContext, useMemo } from 'react';
// 🚨 Asegúrate de que la extensión sea correcta (.ts o .tsx)
import { useSession } from '../hooks/useSession'; 
import type { PropsWithChildren } from 'react'; // Importar el tipo para children

// 1. 🚀 DEFINICIÓN DE LA INTERFAZ (ESENCIAL)
// Esta es la estructura que *debe* devolver tu hook useSession.ts
interface SessionContextType {
    userProfile: any; 
    amigos: FriendOrRequest[]; // 👈 Usamos el tipo exportado
    pendingRequests: FriendOrRequest[]; // 👈 Usamos el tipo exportado
    
    // ... el resto de las propiedades ...
    handleAcceptRequest: (userId: string) => void;
    handleRejectRequest: (userId: string) => void;
    session: any;
    isLoading: boolean;
    onLogout: () => void;
}
export interface FriendOrRequest {
    id: string; 
    username: string; 
    // Agrega aquí todos los campos que tienen tus amigos/solicitudes
}

// 1. 🚀 DEFINICIÓN DE LA INTERFAZ PRINCIPAL

// 2. Definición del Contexto con Tipo y Valor Inicial UNDEFINED
// Es necesario tipar el contexto como SessionContextType o undefined
const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const useSessionContext = () => {
    // 3. Obtener el contexto y verificar
    const context = useContext(SessionContext);
    if (context === undefined) { 
        // Esta comprobación garantiza que, si no es undefined, es SessionContextType
        throw new Error('useSessionContext must be used within a SessionProvider');
    }
    return context;
};

// 4. Aplicar la Asersión de Tipo y Tipificar los Props
// Usamos PropsWithChildren para tipificar el prop children.
export function SessionProvider({ children }: PropsWithChildren) {
    // useSession debe devolver un objeto que contenga TODAS las propiedades de SessionContextType
    const sessionData = useSession();
    
    // 💡 Aquí está la clave: Asertamos que sessionData tiene el tipo correcto.
    const value = useMemo(() => sessionData as SessionContextType, [sessionData]);

    return (
        <SessionContext.Provider value={value}>
            {children}
        </SessionContext.Provider>
    );
}