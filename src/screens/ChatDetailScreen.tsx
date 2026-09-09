// src/screens/ChatDetailScreen.tsx
import React, { useCallback, useEffect } from 'react';
import {
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
} from 'react-native';
import { Video, Phone } from 'lucide-react-native';
import { useNavigation, useRoute, RouteProp, NavigationProp } from '@react-navigation/native';
import { useAppContext } from '../hooks/useAppContext';
import useChat from '../hooks/useChat';
import useFileUploader from '../hooks/useFileUploader';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import IncomingCallOverlay from '../components/IncomingCallOverlay';
import { useWebRTCContext } from '../context/WebRTCContext';

// Definir la interfaz para los parámetros de la ruta
interface ChatDetailParams {
  amigo: {
    id: string;
    username: string;
    chat_id?: string;
    [key: string]: any; // Propiedades adicionales
  };
}

interface AppParamList {
  ChatDetail: ChatDetailParams;
  CallScreen: { amigo: { id: string; username: string } };
  [key: string]: any; // Signatura de índice para rutas dinámicas
}

// Tipar las props de navegación y ruta
type ChatDetailScreenNavigationProp = NavigationProp<AppParamList, 'ChatDetail'>;
type ChatDetailScreenRouteProp = RouteProp<AppParamList, 'ChatDetail'>;

// Definir la interfaz para el perfil de usuario
interface UserProfile {
  id: string;
  username?: string;
  email?: string;
  [key: string]: any; // Propiedades adicionales
}

// Definir la interfaz para los mensajes
interface Message {
  id: string | number;
  sender_id: string;
  content: string;
  content_type: 'image' | 'text'; // Ajustado según MessageBubble
  created_at?: string;             // Ajustado según MessageBubble
  [key: string]: any;              // Propiedades adicionales
}

// Definir el tipo devuelto por useChat
interface UseChatReturn {
  messages: Message[];
  sendMessage: (content: string) => void;
  isLoading: boolean;
  isPartnerOnline: boolean;
}

// Definir el tipo devuelto por useFileUploader
interface UseFileUploaderReturn {
  pickFile: () => Promise<any | null>; // Ajusta según el tipo real de FileData
  uploadFileAndSendMessage: (file: any) => Promise<void>; // Ajusta según el tipo real de FileData
}

// Definir el tipo devuelto por useWebRTCContext
interface WebRTCContextType {
  startCall: (partnerId: string, partnerUsername: string, type: 'video' | 'audio') => void;
}

export default function ChatDetailScreen() {
  const navigation = useNavigation<ChatDetailScreenNavigationProp>(); // Tipado explícito
  const route = useRoute<ChatDetailScreenRouteProp>();
  const { amigo } = route.params || { amigo: { id: '', username: '' } }; // Valor por defecto si no hay params
  const { userProfile, socket } = useAppContext();
  const { startCall } = useWebRTCContext();
  const chatResult = useChat({
    socket,
    userProfile: userProfile || { id: '', username: '', email: '' }, // Manejo de null
    chatId: amigo?.chat_id || '', // Manejo de undefined con valor por defecto
    partnerId: amigo?.id,
  }) as unknown as UseChatReturn;

  // Asegura que todos los mensajes tengan content_type
  const messages: Message[] = (chatResult.messages || []).map((msg: any) => ({
    content_type: msg.content_type ?? 'text',
    ...msg,
  }));
  const { sendMessage, isLoading, isPartnerOnline } = chatResult;

  const { pickFile, uploadFileAndSendMessage } = useFileUploader({
    socket,
    userProfile: userProfile || { id: '', username: '', email: '' }, // Manejo de null
    activeChat: { ...amigo, chat_id: amigo.chat_id || '' }, // Asegurar que chat_id sea string
  }) as UseFileUploaderReturn;

  const handleCombinedSend = useCallback(
    async (content: string) => {
      if (!content.trim() || !userProfile) return;
      sendMessage(content);
    },
    [sendMessage, userProfile]
  );

  const handleAttachFile = useCallback(async () => {
    if (!userProfile) return;
    const pickedFile = await pickFile();
    if (pickedFile) await uploadFileAndSendMessage(pickedFile);
  }, [pickFile, uploadFileAndSendMessage, userProfile]);

  const handleStartCall = (partnerId: string, partnerUsername: string, type: 'video' | 'audio') => {
    if (!userProfile || !isPartnerOnline) {
      Alert.alert('Usuario no disponible', 'El usuario no está en línea o tu sesión no está activa.');
      return;
    }
    startCall(partnerId, partnerUsername, type);
    navigation.navigate('CallScreen', { amigo: { id: partnerId, username: partnerUsername } }); // Corrección aplicada
  };

  useEffect(() => {
    navigation.setOptions({
      title: amigo.username,
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={() => handleStartCall(amigo.id, amigo.username, 'video')}
            disabled={!isPartnerOnline || !userProfile}
            style={[styles.headerButton, (!isPartnerOnline || !userProfile) ? styles.disabledButton : {}]}
          >
            <Video color={isPartnerOnline && userProfile ? '#4F46E5' : '#A0AEC0'} size={24} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleStartCall(amigo.id, amigo.username, 'audio')}
            disabled={!isPartnerOnline || !userProfile}
            style={[styles.headerButton, (!isPartnerOnline || !userProfile) ? styles.disabledButton : {}]}
          >
            <Phone color={isPartnerOnline && userProfile ? '#4F46E5' : '#A0AEC0'} size={24} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, amigo, isPartnerOnline, userProfile]);

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => <MessageBubble message={item} isMe={item.sender_id === userProfile?.id} />,
    [userProfile?.id]
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text>Cargando mensajes...</Text>
        </View>
      ) : (
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id.toString()}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
        />
      )}
      <MessageInput
        onSend={handleCombinedSend}
        onFilePress={handleAttachFile}
        onCameraPress={() => Alert.alert('Cámara', 'Implementar captura de foto/video')}
      />
      <IncomingCallOverlay />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  messagesList: { flex: 1 },
  messagesContent: { paddingVertical: 10 },
  headerButtons: { flexDirection: 'row', marginRight: 10 },
  headerButton: { padding: 10 },
  disabledButton: { opacity: 0.5 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});