// src/screens/ChatListScreen.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { LogOut, UserPlus, BellRing } from 'lucide-react-native';
import { useAppContext } from '../hooks/useAppContext';
import Avatar from '../components/Avatar';
import PendingRequestsSection from '../components/PendingRequestsSection';

// Definir la interfaz para los parámetros de navegación
interface ChatListNavigationParamList {
  ChatDetail: {
    chatId: string;
    partnerId: string;
    partnerUsername: string;
  };
  AddFriendScreen: undefined; // Ajusta si tiene parámetros
  [key: string]: any; // Signatura de índice para rutas dinámicas
}

type ChatListScreenNavigationProp = NavigationProp<ChatListNavigationParamList>;

// Definir la interfaz para UserProfile
interface UserProfile {
  id: string;
  username?: string;
  email?: string;
  avatar_url?: string; // Añadido según uso en Avatar
  [key: string]: any; // Propiedades adicionales
}

// Definir la interfaz para un amigo en friendsList
interface Friend {
  id: string;
  username: string;
  chat_id?: string;
  avatar_url?: string;
  isOnline?: boolean; // Añadido según uso en ChatRow
  [key: string]: any; // Propiedades adicionales
}

// Definir la interfaz para una solicitud pendiente
interface PendingRequest {
  id: string;
  username: string;
  [key: string]: any; // Propiedades adicionales
}

// Definir el tipo devuelto por useAppContext
interface AppContextType {
  userProfile: UserProfile | null;
  friendsList: Friend[];
  pendingRequests: PendingRequest[];
  loadingProfile: boolean;
  handleLogout: () => void;
  handleAcceptRequest: (requestId: string) => void;
  handleRejectRequest: (requestId: string) => void;
  onlineUsers?: string[]; // Opcional si no siempre está presente
}

const ChatListScreen = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();

  // Consumo del contexto con tipado
  const {
    userProfile,
    friendsList,
    pendingRequests,
    loadingProfile,
    handleLogout,
    handleAcceptRequest,
    handleRejectRequest,
    onlineUsers,
  } = useAppContext() as unknown as AppContextType;

  // Validación de Estado de Carga
  if (loadingProfile || !userProfile) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#075E54" />
        <Text style={styles.loadingText}>Cargando perfil y amigos...</Text>
      </View>
    );
  }

  // Manejadores de Interacción
  const handleSelectChat = (amigo: Friend) => {
    navigation.navigate('ChatDetail', {
      chatId: amigo.chat_id || '', // Manejo de undefined
      partnerId: amigo.id,
      partnerUsername: amigo.username,
    });
  };

  const handleAppLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar tu sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sí, Cerrar', onPress: handleLogout },
      ]
    );
  };

  const handleAddFriend = () => {
    navigation.navigate('AddFriendScreen');
  };

  // Componente de Fila para cada Chat
  const ChatRow = ({ item }: { item: Friend }) => {
    const isFriendOnline = item.isOnline || false; // Valor por defecto si no está definido

    return (
      <TouchableOpacity style={styles.chatRow} onPress={() => handleSelectChat(item)}>
        <Avatar username={item.username} avatarUrl={item.avatar_url} size="md" />
        <View style={styles.chatInfo}>
          <Text style={styles.chatUsername} numberOfLines={1}>
            {item.username}
          </Text>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {isFriendOnline ? '🟢 En línea' : '⚫ Desconectado'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // Renderizado Principal
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileContainer}>
          <Avatar username={userProfile.username} avatarUrl={userProfile.avatar_url} size="lg" />
          <Text style={styles.profileUsername}>{userProfile.username}</Text>
          <TouchableOpacity onPress={handleAppLogout} style={styles.logoutButton}>
            <LogOut color="red" size={20} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleAddFriend} style={styles.addFriendButton}>
          <UserPlus color="#3B82F6" size={24} />
        </TouchableOpacity>
      </View>

      {pendingRequests && pendingRequests.length > 0 && (
        <PendingRequestsSection
          pendingRequests={pendingRequests}
          handleAcceptRequest={handleAcceptRequest}
          handleRejectRequest={handleRejectRequest}
        />
      )}

      <FlatList
        data={friendsList}
        renderItem={ChatRow}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Aún no tienes amigos. ¡Agrega uno!</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 0,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileUsername: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginLeft: 10,
  },
  logoutButton: {
    marginLeft: 10,
  },
  addFriendButton: {
    padding: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: '#075E54',
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#FFFFFF',
  },
  chatInfo: {
    marginLeft: 10,
    flex: 1,
  },
  chatUsername: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  lastMessage: {
    fontSize: 14,
    color: '#6B7280',
  },
  list: {
    flex: 1,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    padding: 20,
  },
});

export default ChatListScreen;