// src/screens/SettingsScreen.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppContext } from '../hooks/useAppContext';

// Definir la interfaz para UserProfile
interface UserProfile {
  id: string;
  username?: string;
  email?: string;
  [key: string]: any; // Propiedades adicionales
}

// Definir el tipo devuelto por useAppContext (simplificado)
interface AppContextType {
  userProfile: UserProfile | null;
}

export default function SettingsScreen() {
  const { userProfile } = useAppContext() as AppContextType;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ajustes de Usuario</Text>
      {userProfile && (
        <Text style={styles.profileText}>Bienvenido, {userProfile.username}</Text>
      )}
      <Text style={styles.infoText}>
        Aquí se configurarán las opciones de perfil, notificaciones, etc.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  profileText: {
    fontSize: 18,
    marginBottom: 10,
    color: '#075E54',
  },
  infoText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
});