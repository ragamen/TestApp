// src/screens/UsernameSetupScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../services/supabaseClient';
import { useAppContext } from '../hooks/useAppContext';

// Definir la interfaz para la sesión de Supabase
interface Session {
  user: {
    id: string;
    email: string;
    [key: string]: any;
  } | null;
}

// Definir la interfaz para UserProfile
interface UserProfile {
  id: string;
  username?: string;
  email?: string;
  [key: string]: any;
}

// Definir el tipo devuelto por useAppContext
interface AppContextType {
  session: Session | null;
  handleLogout: () => void;
  loadUserData: (user: Session['user'] | null, session: Session | null) => Promise<void>;
  userProfile: UserProfile | null;
}

export default function UsernameSetupScreen() {
  const { session, handleLogout, loadUserData, userProfile } = useAppContext() as AppContextType;

  // Si ya tiene nombre de usuario, se oculta (fallback)
  if (userProfile && userProfile.username) {
    return null;
  }

  const user = session?.user;
  const [newUsername, setNewUsername] = useState<string>('');
  const [isSettingUsername, setIsSettingUsername] = useState<boolean>(false);

  const handleSetUsername = async () => {
    if (!newUsername.trim() || !user) {
      Alert.alert('Error', 'Ingresa un nombre de usuario y asegúrate de estar logueado.');
      return;
    }

    setIsSettingUsername(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(
          { id: user.id, username: newUsername.trim(), email: user.email },
          { onConflict: 'id' }
        );

      if (error) {
        if (error.code === '23505') {
          Alert.alert('Error', 'Nombre de usuario ya en uso');
        } else {
          Alert.alert('Error', 'Error al guardar.');
        }
      } else {
        Alert.alert('Éxito', '¡Nombre guardado! Entrando a la aplicación...');
        await loadUserData(user, session);
      }
    } catch (e) {
      console.error('Error en handleSetUsername:', e);
      Alert.alert('Error', 'Ocurrió un error inesperado.');
    } finally {
      setIsSettingUsername(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Elige tu Nombre de Usuario</Text>
      <Text style={styles.subtitle}>Este será tu nombre público en la aplicación.</Text>

      <TextInput
        style={styles.input}
        placeholder="Tu nombre de usuario único"
        placeholderTextColor="#999"
        value={newUsername}
        onChangeText={setNewUsername}
        autoCapitalize="none"
        maxLength={30}
        editable={!isSettingUsername}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSetUsername}
        disabled={isSettingUsername || newUsername.trim().length < 3}
      >
        {isSettingUsername ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.buttonText}>Comenzar a Chatear</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={handleLogout} style={{ marginTop: 20 }}>
        <Text style={{ color: '#D32F2F', fontWeight: 'bold' }}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 40, textAlign: 'center' },
  input: {
    width: '100%',
    padding: 15,
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 18,
    backgroundColor: '#F9F9F9',
  },
  button: {
    width: '100%',
    backgroundColor: '#075E54',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    minHeight: 50,
  },
  buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});