// src/hooks/useWebRTC.ts
import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, Platform } from 'react-native';

// Declaración de variables de WebRTC y Sound con tipos
let mediaDevices: any;
let RTCPeerConnection: any;
let RTCIceCandidate: any;
let RTCSessionDescription: any;
let Sound: any;

// Tipos de react-native-webrtc (puedes instalar @types/react-native-webrtc si no está)
interface MediaStream {
  getTracks(): MediaStreamTrack[];
  getAudioTracks(): MediaStreamTrack[];
  getVideoTracks(): MediaStreamTrack[];
}

interface MediaStreamTrack {
  stop(): void;
  kind: 'audio' | 'video';
  enabled: boolean;
  // Agrega otras propiedades según necesites
}

// Carga condicional (solo en el lado nativo/cliente)
if (Platform.OS !== 'web') {
  try {
    const RNWebRTC = require('react-native-webrtc');
    const RNSound = require('react-native-sound');

    mediaDevices = RNWebRTC.mediaDevices;
    RTCPeerConnection = RNWebRTC.RTCPeerConnection;
    RTCIceCandidate = RNWebRTC.RTCIceCandidate;
    RTCSessionDescription = RNWebRTC.RTCSessionDescription;
    Sound = RNSound.default;

    console.log('✅ Componentes WebRTC cargados correctamente en el cliente.');
  } catch (e) {
    console.warn('⚠️ WebRTC o Sound no disponibles en el entorno de compilación (SSR/Web).');
  }
}

// Configuración del servidor ICE
const peerConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

// Tipos
interface UserProfile {
  id: string;
  username: string;
}

interface WebRTCOptions {
  socket: any; // Ajusta el tipo de socket según tu implementación (ej. SocketIOClient.Socket)
  userProfile: UserProfile;
  amigos?: any[]; // Ajusta según el tipo real de amigos
  setMissedCall?: (missed: boolean) => void;
  onCallStart: (partnerId: string, partnerUsername: string) => void;
}

interface WebRTCState {
  endCall: () => void;
  // Agrega otras funciones que devuelva según sea necesario
}

const useWebRTC = ({
  socket,
  userProfile,
  amigos,
  setMissedCall,
  onCallStart,
}: WebRTCOptions): WebRTCState => {
  const [isCalling, setIsCalling] = useState(false);
  const [isInCall, setIsInCall] = useState(false);
  const [incomingCall, setIncomingCall] = useState<any>(null);
  const [currentCall, setCurrentCall] = useState<any>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [localStreamState, setLocalStreamState] = useState<MediaStream | null>(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [reconnectStatus, setReconnectStatus] = useState<any>(null);

  const localStreamRef = useRef<MediaStream | null>(null);
  const peerRef = useRef<any>(null); // RTCPeerConnection no tiene tipo exacto aquí
  const ringtoneRef = useRef<any>(null);

  const startLocalMedia = useCallback(async (): Promise<MediaStream | null> => {
    if (!mediaDevices) {
      console.error('La funcionalidad de llamada no está disponible.');
      return null;
    }

    try {
      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: videoEnabled,
      });

      localStreamRef.current = stream;
      setLocalStreamState(stream);
      console.log('✅ Medios locales obtenidos en RN.');
      return stream;
    } catch (err) {
      console.error('❌ Error al obtener medios locales en RN:', err);
      setIsCalling(false);
      setIncomingCall(null);
      return null;
    }
  }, [videoEnabled]);

  const createPeerConnection = useCallback((stream: MediaStream, partnerId: string, isCaller: boolean) => {
    if (!RTCPeerConnection) {
      console.warn('RTCPeerConnection no está disponible.');
      return null;
    }

    const pc = new RTCPeerConnection(peerConfiguration);
    peerRef.current = pc;

    // Añadir las pistas locales con tipo explícito
    stream.getTracks().forEach((track: MediaStreamTrack) => {
      pc.addTrack(track, stream);
    });

    pc.onicecandidate = (event: any) => {
      if (event.candidate) {
        socket.emit('webrtcSignal', {
          toUserId: partnerId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event: any) => {
      setRemoteStream(event.streams[0]);
      console.log('✅ Stream remoto recibido.');
    };

    pc.onconnectionstatechange = (event: any) => {
      console.log('Estado de la conexión:', pc.connectionState);
    };

    return pc;
  }, [socket]);

  const endCall = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      localStreamRef.current = null;
      setLocalStreamState(null);
    }

    if (peerRef.current) {
      peerRef.current.close();
      peerRef.current = null;
    }

    if (ringtoneRef.current) {
      ringtoneRef.current.stop();
    }

    setIsCalling(false);
    setIsInCall(false);
    setIncomingCall(null);
    setRemoteStream(null);
    setCurrentCall(null);
    setReconnectStatus(null);

    if (currentCall?.partnerId && socket) {
      socket.emit('endCall', { toUserId: currentCall.partnerId });
    }

    console.log('📞 Llamada finalizada y recursos limpiados.');
  }, [currentCall, socket]);

  const handleIncomingCall = useCallback(
    (data: any) => {
      console.log('📞 Llamada entrante de:', data.callerId);
      setIncomingCall(data);
    },
    [userProfile, amigos, setIncomingCall, ringtoneRef]
  );

  const handleWebRTCSignal = useCallback(
    async ({ sdp, candidate, fromUserId }: any) => {
      const pc = peerRef.current;

      if (!pc || !RTCIceCandidate || !RTCSessionDescription) return;

      if (sdp) {
        try {
          const rtcSdp = new RTCSessionDescription(sdp);
          await pc.setRemoteDescription(rtcSdp);

          if (sdp.type === 'offer') {
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);

            socket.emit('webrtcSignal', {
              toUserId: fromUserId,
              sdp: pc.localDescription,
            });
          }
        } catch (e) {
          console.error('Error al manejar SDP:', e);
        }
      } else if (candidate) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.error('Error al agregar ICE Candidate:', e);
        }
      }
    },
    [socket, RTCIceCandidate, RTCSessionDescription]
  );

  useEffect(() => {
    if (!socket) return;

    console.log('Configurando listeners de Socket.IO...');

    socket.on('incomingCall', handleIncomingCall);
    socket.on('webrtcSignal', handleWebRTCSignal);
    socket.on('callEnded', endCall);
    socket.on('busy', endCall);
    socket.on('socketError', (msg: any) => console.error('Error de Socket:', msg));

    return () => {
      console.log('Limpiando listeners de Socket.IO.');
      socket.off('incomingCall', handleIncomingCall);
      socket.off('webrtcSignal', handleWebRTCSignal);
      socket.off('callEnded', endCall);
      socket.off('busy', endCall);
    };
  }, [socket, handleIncomingCall, handleWebRTCSignal, endCall]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'background' && isInCall) {
        console.warn('App en segundo plano durante la llamada. Puede perderse la conexión.');
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [isInCall]);

  return {
    endCall,
  };
};

export default useWebRTC;