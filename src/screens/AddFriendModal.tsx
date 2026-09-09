// src/components/AddFriendModal.tsx
import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { supabase } from '../services/supabaseClient'; // Ajusta la ruta a tu cliente supabase
import { UserPlus, Send, X } from 'lucide-react-native'; // Asegúrate de tener esta librería instalada
import { useNavigation } from '@react-navigation/native'; // Reemplazo de useRouter

// Definir la interfaz para el perfil de usuario (ajusta según tu estructura)
interface UserProfile {
  id: string;
  username?: string;
  email?: string;
  [key: string]: any; // Propiedades adicionales
}

// Definir la interfaz para el perfil del amigo (ajusta según la respuesta de Supabase)
interface FriendProfile extends UserProfile {
  // Propiedades específicas del amigo si las hay
}

const isValidEmail = (email: string): boolean => {
  return /\S+@\S+\.\S+/.test(email);
};

// Hook o Contexto para obtener el userProfile (Ajusta esto según cómo lo pases)
// Por simplicidad, asumimos que viene de un contexto o prop. Reemplaza con tu implementación real.
const useUserProfile = (): UserProfile => {
  // Placeholder temporal, reemplaza con tu lógica de contexto o props
  return { id: '...', username: '...', email: '...' };
};

interface AddFriendModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AddFriendModalScreen({ visible, onClose }: AddFriendModalProps) {
  const navigation = useNavigation(); // Hook de navegación de React Navigation
  const userProfile = useUserProfile(); // Obtener el perfil del usuario actual
  const [friendIdentifier, setFriendIdentifier] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Usar useCallback para evitar recreación innecesaria
  const handleSendRequest = useCallback(async () => {
    const identifier = friendIdentifier.trim();

    // Usar Alert.alert en lugar de toast para mostrar mensajes
    if (loading || !identifier) {
      Alert.alert('Error', 'Por favor, introduce un correo electrónico o nombre de usuario.');
      return;
    }

    setLoading(true);

    try {
      // Lógica de Supabase (ejemplo basado en una implementación típica)
      let friendProfile: FriendProfile | null = null;

      if (isValidEmail(identifier)) {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, username, email')
          .eq('email', identifier)
          .single();
        if (error) throw error;
        friendProfile = data;
      } else {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, username, email')
          .eq('username', identifier)
          .single();
        if (error) throw error;
        friendProfile = data;
      }

      if (!friendProfile || friendProfile.id === userProfile.id) {
        throw new Error('Usuario no encontrado o eres tú mismo.');
      }

      // Insertar solicitud en la tabla 'friend_requests' (ajusta según tu esquema)
      const { error: requestError } = await supabase.from('friend_requests').insert({
        sender_id: userProfile.id,
        receiver_id: friendProfile.id,
        status: 'pending',
      });

      if (requestError) throw requestError;

      // Reemplaza toast.success/error/info con Alert.alert
      Alert.alert(
        'Éxito',
        `Solicitud enviada a ${friendProfile.username || friendProfile.email}!`,
      );
      setFriendIdentifier('');
      onClose(); // Cierra el modal
      // Si necesitas llamar a onFriendRequestSent, lo harías a través de un Contexto global.

    } catch (error: any) {
      console.error('Error al enviar solicitud de amistad:', error.message);
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }, [friendIdentifier, userProfile.id, onClose]); // Dependencias del useCallback

  // --- Renderizado de React Native ---
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeButton}
          activeOpacity={0.7}
        >
          <X size={24} color="#6B7280" />
        </TouchableOpacity>

        <View style={styles.header}>
          <UserPlus size={24} color="#3B82F6" style={styles.headerIcon} />
          <Text style={styles.headerText}>Agregar Amigo</Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Correo electrónico o nombre de usuario"
          placeholderTextColor="#9CA3AF"
          value={friendIdentifier}
          onChangeText={setFriendIdentifier}
          editable={!loading}
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[
            styles.button,
            styles.primaryButton,
            (!friendIdentifier.trim() || loading) && styles.disabledButton,
          ]}
          onPress={handleSendRequest}
          disabled={!friendIdentifier.trim() || loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Send size={20} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.buttonText}>Enviar Solicitud</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onClose}
          disabled={loading}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryButtonText}>Cerrar</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// --- Estilos de React Native ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF', // Fondo del modal
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 8,
    borderRadius: 20,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  headerIcon: {
    marginRight: 8,
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  input: {
    height: 50,
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 8,
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#3B82F6',
  },
  secondaryButton: {
    backgroundColor: '#E5E7EB',
    borderColor: '#D1D5DB',
    borderWidth: 1,
  },
  disabledButton: {
    backgroundColor: '#93C5FD', // Un tono más claro de azul
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButtonText: {
    color: '#4B5563',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginRight: 8,
  },
});