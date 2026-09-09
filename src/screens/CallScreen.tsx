// src/screens/CallScreen.tsx
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useRoute, RouteProp } from '@react-navigation/native';
import CallScreenUI from '../components/CallScreenUI';
import { useWebRTCContext } from '../context/WebRTCContext';

// Definir la interfaz para los parámetros de la ruta localmente
interface CallScreenParams {
  amigo: {
    id: string;
    username: string;
  };
}

// Definir el tipo de parámetros de navegación localmente
interface CallScreenNavigationParamList {
  CallScreen: CallScreenParams;
  [key: string]: any; // Signatura de índice para rutas dinámicas
}

// Tipar las props de navegación y ruta
type CallScreenNavigationProp = StackNavigationProp<CallScreenNavigationParamList, 'CallScreen'>;
type CallScreenRouteProp = RouteProp<CallScreenNavigationParamList, 'CallScreen'>;

export default function CallScreen() {
  const navigation = useNavigation<CallScreenNavigationProp>();
  const route = useRoute<CallScreenRouteProp>();
  const { amigo } = route.params;
  const { startCall } = useWebRTCContext();

  // Ejemplo de lógica para manejar la llamada
  React.useEffect(() => {
    // Simular inicio de llamada
    if (amigo) {
      startCall(amigo.id, amigo.username, 'video'); // O 'audio' según el caso
    }

    // Cleanup al desmontar
    return () => {
      // Lógica para terminar la llamada si es necesario
      console.log('Call ended');
    };
  }, [amigo, startCall]);

  const handleEndCall = () => {
    navigation.goBack(); // Regresar a la pantalla anterior
  };

  return (
    <CallScreenUI
      partnerName={amigo.username}
      onEndCall={handleEndCall}
    />
  );
}