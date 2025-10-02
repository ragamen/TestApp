// src/hooks/useWebRTC.js
import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, Platform } from 'react-native';

let mediaDevices, RTCPeerConnection, RTCIceCandidate, RTCSessionDescription, Sound;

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
    console.warn('⚠️ WebRTC o Sound no disponibles en el entorno de compilación (SSR/Web).', e);
  }
}

const peerConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

const useWebRTC = ({ socket, userProfile }) => {
  const [isCalling, setIsCalling] = useState(false);
  const [isInCall, setIsInCall] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);
  const [currentCall, setCurrentCall] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [reconnectStatus, setReconnectStatus] = useState(null);

  const localStreamRef = useRef(null);
  const peerRef = useRef(null);
  const ringtoneRef = useRef(null);

  const startLocalMedia = useCallback(async () => {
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
      setLocalStream(stream);
      console.log('✅ Medios locales obtenidos en RN.');
      return stream;
    } catch (err) {
      console.error('❌ Error al obtener medios locales en RN:', err);
      setIsCalling(false);
      setIncomingCall(null);
      return null;
    }
  }, [videoEnabled]);

  const createPeerConnection = useCallback(
    (stream, partnerId, isCaller) => {
      if (!RTCPeerConnection) {
        console.warn('RTCPeerConnection no está disponible.');
        return null;
      }
      const pc = new RTCPeerConnection(peerConfiguration);
      peerRef.current = pc;

      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtcSignal', {
            toUserId: partnerId,
            candidate: event.candidate,
          });
        }
      };

      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        console.log('✅ Stream remoto recibido.');
      };

      pc.onconnectionstatechange = () => {
        console.log('Estado de la conexión:', pc.connectionState);
        if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
          setReconnectStatus('disconnected');
          endCall();
        }
      };

      return pc;
    },
    [socket]
  );

  const startCall = useCallback(
    async (partnerId, partnerUsername, type) => {
      if (!socket || !userProfile) return;
      setIsCalling(true);
      const stream = await startLocalMedia();
      if (!stream) {
        setIsCalling(false);
        return;
      }
      const pc = createPeerConnection(stream, partnerId, true);
      if (!pc) {
        setIsCalling(false);
        return;
      }
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        setCurrentCall({ partnerId, partnerUsername, type });
        setIsInCall(true);
        socket.emit('webrtcSignal', {
          toUserId: partnerId,
          sdp: pc.localDescription,
        });
      } catch (err) {
        console.error('Error al iniciar llamada:', err);
        endCall();
      }
    },
    [socket, userProfile, startLocalMedia, createPeerConnection]
  );

  const endCall = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      setLocalStream(null);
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

  const acceptCall = useCallback(async () => {
    if (!incomingCall || !peerRef.current || !socket) return;
    setIsInCall(true);
    setIsCalling(false);
    socket.emit('acceptCall', { toUserId: incomingCall.callerId });
    setIncomingCall(null);
  }, [incomingCall, socket]);

  const rejectCall = useCallback(() => {
    if (!incomingCall || !socket) return;
    socket.emit('endCall', { toUserId: incomingCall.callerId });
    setIncomingCall(null);
    endCall();
  }, [incomingCall, socket, endCall]);

  const handleIncomingCall = useCallback(
    async (data) => {
      console.log('📞 Llamada entrante de:', data.callerId);
      setIncomingCall(data);
      if (!socket || !userProfile) return;
      const stream = await startLocalMedia();
      if (!stream) {
        socket.emit('busy', { toUserId: data.callerId });
        setIncomingCall(null);
        return;
      }
      const pc = createPeerConnection(stream, data.callerId, false);
      if (!pc) {
        socket.emit('busy', { toUserId: data.callerId });
        setIncomingCall(null);
        return;
      }
      setCurrentCall({ partnerId: data.callerId, partnerUsername: data.callerUsername, type: data.type });
    },
    [socket, userProfile, startLocalMedia, createPeerConnection]
  );

  const handleWebRTCSignal = useCallback(
    async ({ sdp, candidate, fromUserId }) => {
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
    [socket]
  );

  useEffect(() => {
    if (!socket) return;
    console.log('Configurando listeners de Socket.IO...');
    socket.on('incomingCall', handleIncomingCall);
    socket.on('webrtcSignal', handleWebRTCSignal);
    socket.on('callEnded', endCall);
    socket.on('busy', endCall);
    socket.on('socketError', (msg) => console.error('Error de Socket:', msg));
    return () => {
      console.log('Limpiando listeners de Socket.IO.');
      socket.off('incomingCall', handleIncomingCall);
      socket.off('webrtcSignal', handleWebRTCSignal);
      socket.off('callEnded', endCall);
      socket.off('busy', endCall);
      socket.off('socketError');
    };
  }, [socket, handleIncomingCall, handleWebRTCSignal, endCall]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === 'background' && isInCall) {
        console.warn('App en segundo plano durante la llamada. Puede perderse la conexión.');
        setReconnectStatus('background');
      } else if (nextAppState === 'active' && reconnectStatus === 'background') {
        console.log('App volvió a primer plano. Intentando reconectar...');
        setReconnectStatus(null);
      }
    };
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, [isInCall, reconnectStatus]);

  return {
    startCall,
    endCall,
    acceptCall,
    rejectCall,
    localStream,
    remoteStream,
    isCalling,
    isInCall,
    incomingCall,
    currentCall,
    videoEnabled,
    setVideoEnabled,
    isMuted,
    setIsMuted,
    reconnectStatus,
  };
};

export default useWebRTC;