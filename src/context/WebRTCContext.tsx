// src/context/WebRTCContext.tsx
import React, { createContext, useContext, useMemo } from 'react';
import useWebRTC from '../hooks/useWebRTC';
import { useAppContext } from './AppContext';
import { useSocketContext } from './SocketContext';
import { useNavigation } from '@react-navigation/native'; // Corregido: useNavigation desde @react-navigation/native
import { StackNavigationProp } from '@react-navigation/stack'; // StackNavigationProp desde @react-navigation/stack
import { RootStackParamList } from '../../App'; // Ajusta la importación según tu estructura

// Definir el tipo de userProfile
interface UserProfile {
  id: string;
  username: string;
}

// Definir el tipo de las funciones devueltas por useWebRTC
interface WebRTCValue {
  endCall: () => void;
  // Agrega otras propiedades que useWebRTC devuelva según sea necesario
}

// Tipo del contexto
const WebRTCContext = createContext<WebRTCValue | undefined>(undefined);

export const useWebRTCContext = (): WebRTCValue => {
  const context = useContext(WebRTCContext);
  if (!context) {
    throw new Error('useWebRTCContext must be used within a WebRTCProvider');
  }
  return context;
};

export const WebRTCProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useAppContext();
  const { socket } = useSocketContext();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const userProfile = useMemo(() => ({
    id: session?.user?.id || '',
    username: session?.user?.user_metadata?.username || 'Usuario',
  }), [session]);

  const handleCallStartNavigation = (partnerId: string, partnerUsername: string) => {
    navigation.navigate('CallScreen', { amigo: { id: partnerId, username: partnerUsername } });
  };

  const webrtc = useWebRTC({
    socket,
    userProfile,
    onCallStart: handleCallStartNavigation,
  });

  const value = useMemo(() => webrtc, [webrtc]);

  return (
    <WebRTCContext.Provider value={value}>
      {children}
    </WebRTCContext.Provider>
  );
};