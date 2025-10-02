// src/screens/CallScreen.js (EL ARCHIVO DE RUTA DE EXPO)

import React, { useState, useEffect } from 'react';
import { Platform, View, Text, ActivityIndicator } from 'react-native';

// 🛑 IMPORTANTE: No importes nada que importe 'react-native-webrtc' aquí.

let CallScreenComponent = null;

// 1. Cargamos el componente de UI real solo en el cliente
if (Platform.OS !== 'web') {
    try {
        // Usamos require() para cargar el componente real solo en el entorno nativo
        CallScreenComponent = require('../components/CallScreenUI').default; 
    } catch (e) {
        console.error("No se pudo cargar CallScreenUI en el entorno nativo.", e.message);
    }
} else {
    // Si estamos en web o SSR, proveemos un fallback que no use WebRTC
    CallScreenComponent = () => (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' }}>
            <Text style={{ color: 'white' }}>Funcionalidad de llamada no disponible en Web.</Text>
        </View>
    );
}

// 2. El componente de la ruta simplemente renderiza el componente cargado.
export default function CallScreen(props) {
    if (!CallScreenComponent) {
        // Muestra un cargador si la carga dinámica está en curso (aunque es síncrona con require)
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' }}>
                <ActivityIndicator size="large" color="#FFF" />
                <Text style={{ color: 'white', marginTop: 10 }}>Iniciando llamada...</Text>
            </View>
        );
    }
    
    // Pasa todas las propiedades (props) al componente real.
    return <CallScreenComponent {...props} />;
}