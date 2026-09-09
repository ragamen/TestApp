// src/context/WebRTCContext.ts
import React, { createContext, useContext, useState } from 'react';

interface WebRTCContextType {
  startCall: (partnerId: string, partnerUsername: string, type: 'video' | 'audio') => void;
  endCall: () => void;
}

const WebRTCContext = createContext<WebRTCContextType | undefined>(undefined);

export function useWebRTCContext(): WebRTCContextType {
  const [state] = useState<WebRTCContextType>({
    startCall: (partnerId, partnerUsername, type) => {
      console.log(`Starting ${type} call with ${partnerUsername} (${partnerId})`);
      // Implementa la lógica de WebRTC aquí
    },
    endCall: () => {
      console.log('Call ended');
      // Implementa la lógica para terminar la llamada aquí
    },
  });

  return state;
}

// Componente proveedor
export const WebRTCProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const webRTCContextValue = useWebRTCContext();
  return <WebRTCContext.Provider value={webRTCContextValue}>{children}</WebRTCContext.Provider>;
};

export default WebRTCContext; // Exportación opcional del contexto si lo usas directamente