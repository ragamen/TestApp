// src/components/CallScreenUI.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

interface CallScreenUIProps {
  partnerName: string;
  onEndCall: () => void;
}

export default function CallScreenUI({ partnerName, onEndCall }: CallScreenUIProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.partnerName}>Llamada con {partnerName}</Text>
      <Button title="Colgar" onPress={onEndCall} color="#FF0000" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  partnerName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1F2937',
  },
});