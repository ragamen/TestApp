// src/context/WebRTCContext.js
import React, { createContext, useContext } from 'react';
import { useNavigation } from '@react-navigation/native';
import useWebRTC from '../hooks/useWebRTC';
import { useSessionContext } from './SessionContext';
import { useSocketContext } from './socketContext';

const WebRTCContext = createContext(null);

export const WebRTCProvider = ({ children }) => {
  const navigation = useNavigation();
  const { session } = useSessionContext();
  const { socket } = useSocketContext();
  const { userProfile } = useSessionContext();
  const { startCall, endCall, localStream, remoteStream, isCallActive } = useWebRTC({
    socket,
    userProfile,
  });

  const handleStartCall = (partnerId, partnerUsername, type) => {
    if (!socket || !userProfile) return;
    startCall(partnerId, partnerUsername, type);
    navigation.navigate('CallScreen', { amigo: { id: partnerId, username: partnerUsername } });
  };

  const value = {
    startCall: handleStartCall,
    endCall,
    localStream,
    remoteStream,
    isCallActive,
  };

  return <WebRTCContext.Provider value={value}>{children}</WebRTCContext.Provider>;
};

export const useWebRTCContext = () => {
  const context = useContext(WebRTCContext);
  if (!context) throw new Error('useWebRTCContext must be used within a WebRTCProvider');
  return context;
};