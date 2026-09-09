// src/components/IncomingCallOverlay.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useWebRTCContext } from '../context/WebRTCContext';

interface IncomingCallOverlayProps {
  callerName?: string;
  callType?: 'video' | 'audio';
  onAccept?: () => void;
  onReject?: () => void;
}

export default function IncomingCallOverlay({ callerName = 'Desconocido', callType = 'video', onAccept, onReject }: IncomingCallOverlayProps) {
  const { startCall, endCall } = useWebRTCContext();

  const handleAccept = () => {
    if (onAccept) onAccept();
    console.log('Call accepted');
  };

  const handleReject = () => {
    if (onReject) onReject();
    endCall(); // Ahora está disponible
    console.log('Call rejected');
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.callContainer}>
        <Text style={styles.callerText}>Llamada entrante de {callerName}</Text>
        <Text style={styles.callTypeText}>{callType === 'video' ? 'Video' : 'Audio'}</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={[styles.button, styles.acceptButton]} onPress={handleAccept}>
            <Text style={styles.buttonText}>Aceptar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.rejectButton]} onPress={handleReject}>
            <Text style={styles.buttonText}>Rechazar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  callerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 10,
  },
  callTypeText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    flex: 1,
    marginHorizontal: 5,
  },
  acceptButton: {
    backgroundColor: '#10B981', // Verde para aceptar
  },
  rejectButton: {
    backgroundColor: '#EF4444', // Rojo para rechazar
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});