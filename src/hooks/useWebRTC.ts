// src/hooks/useWebRTC.ts
import { useState, useCallback, useEffect } from 'react';
import { RTCPeerConnection, mediaDevices } from 'react-native-webrtc';

interface WebRTCOptions {
  socket: any; // Ajusta el tipo según tu implementación
  userProfile: { id: string; username: string };
  onCallStart: (partnerId: string, partnerUsername: string) => void;
}

interface WebRTCState {
  endCall: () => void;
  isReceivingCall: boolean;
  partnerUsername?: string;
  callType?: 'audio' | 'video';
  handleAcceptCall: () => void;
  handleRejectCall: () => void;
  startCall?: (partnerId: string, partnerUsername: string, type: string) => void;
}

const useWebRTC = ({ socket, userProfile, onCallStart }: WebRTCOptions): WebRTCState => {
  const [isReceivingCall, setIsReceivingCall] = useState(false);
  const [partnerUsername, setPartnerUsername] = useState<string | undefined>(undefined);
  const [callType, setCallType] = useState<'audio' | 'video' | undefined>(undefined);

  // Ejemplo de manejo de llamada entrante (ajusta según tu socket)
  useEffect(() => {
    socket.on('incomingCall', ({ fromUsername, type }: { fromUsername: string; type: 'audio' | 'video' }) => {
      setIsReceivingCall(true);
      setPartnerUsername(fromUsername);
      setCallType(type);
    });

    return () => {
      socket.off('incomingCall');
    };
  }, [socket]);

  const handleAcceptCall = useCallback(() => {
    setIsReceivingCall(false);
    // Lógica para aceptar la llamada (ej. iniciar RTCPeerConnection)
    console.log('Llamada aceptada de', partnerUsername);
  }, [partnerUsername]);

  const handleRejectCall = useCallback(() => {
    setIsReceivingCall(false);
    setPartnerUsername(undefined);
    setCallType(undefined);
    console.log('Llamada rechazada de', partnerUsername);
  }, [partnerUsername]);

  const endCall = useCallback(() => {
    // Lógica para finalizar la llamada
    console.log('Llamada finalizada');
  }, []);

  const startCall = useCallback(async (partnerId: string, partnerUsername: string, type: string) => {
    // Lógica para iniciar una llamada
    console.log('Iniciando llamada a', partnerUsername);
    onCallStart(partnerId, partnerUsername);
  }, [onCallStart]);

  return {
    endCall,
    isReceivingCall,
    partnerUsername,
    callType,
    handleAcceptCall,
    handleRejectCall,
    startCall,
  };
};

export default useWebRTC;