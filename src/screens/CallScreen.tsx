// src/screens/CallScreen.tsx
import React, { useState, useEffect } from 'react';
import { Platform, View, Text, ActivityIndicator } from 'react-native';

// Tipado de las props basado en RootStackParamList
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App'; // Ajusta la importación según tu estructura

type CallScreenProps = {
  route: RouteProp<RootStackParamList, 'CallScreen'>;
  navigation: any; // Puedes tipar esto con StackNavigationProp si lo necesitas
};

// Declaración del componente dinámico con tipo
let CallScreenComponent: React.ComponentType<CallScreenProps> | null = null;

// Carga condicional (solo en el cliente)
if (Platform.OS !== 'web') {
  try {
    // Usamos require() para cargar el componente real solo en el entorno nativo
    CallScreenComponent = require('../components/CallScreenUI').default as React.ComponentType<CallScreenProps>;
  } catch (e) {
    if (e instanceof Error) {
      console.error('No se pudo cargar CallScreenUI en el entorno nativo.', e.message);
    } else {
      console.error('No se pudo cargar CallScreenUI en el entorno nativo.', e);
    }
  }
} else {
  // Fallback para Web o SSR que no use WebRTC
  CallScreenComponent = () => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' }}>
      <Text style={{ color: 'white' }}>Funcionalidad de llamada no disponible en Web.</Text>
    </View>
  );
}

// Componente de la ruta
export default function CallScreen({ route, navigation }: CallScreenProps) {
  if (!CallScreenComponent) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' }}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={{ color: 'white', marginTop: 10 }}>Iniciando llamada...</Text>
      </View>
    );
  }

  // Pasa todas las propiedades al componente real
  return <CallScreenComponent route={route} navigation={navigation} />;
}