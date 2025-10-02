// src/screens/ChatDetailScreen.js
import React, { useCallback, useEffect } from 'react';
import { View, FlatList, KeyboardAvoidingView, Platform, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import { Video, Phone } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppContext } from '../hooks/useAppContext';
import useChat from '../hooks/useChat';
import useFileUploader from '../hooks/useFileUploader';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import IncomingCallOverlay from '../components/IncomingCallOverlay';
import { useWebRTCContext } from '../context/WebRTCContext';

export default function ChatDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { amigo } = route.params || {};
  const { userProfile } = useAppContext();
  const { startCall } = useWebRTCContext();
  const { messages, sendMessage, isLoading, isPartnerOnline } = useChat({
    socket: useAppContext().socket,
    userProfile,
    chatId: amigo?.chat_id,
    partnerId: amigo?.id,
  });

  const { pickFile, uploadFileAndSendMessage } = useFileUploader({
    socket: useAppContext().socket,
    userProfile,
    amigo,
  });

  const handleCombinedSend = useCallback(
    async (content) => {
      if (!content.trim()) return;
      sendMessage(content);
    },
    [sendMessage]
  );

  const handleAttachFile = useCallback(async () => {
    const pickedFile = await pickFile();
    if (pickedFile) await uploadFileAndSendMessage(pickedFile);
  }, [pickFile, uploadFileAndSendMessage]);

  const handleStartCall = (partnerId, partnerUsername, type) => {
    if (isPartnerOnline) {
      startCall(partnerId, partnerUsername, type);
      navigation.navigate('CallScreen', { amigo: { id: partnerId, username: partnerUsername } });
    } else {
      Alert.alert('Usuario no disponible', 'El usuario no está en línea para realizar la llamada.');
    }
  };

  useEffect(() => {
    navigation.setOptions({
      title: amigo.username,
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={() => handleStartCall(amigo.id, amigo.username, 'video')}
            disabled={!isPartnerOnline}
            style={[styles.headerButton, !isPartnerOnline ? styles.disabledButton : {}]}
          >
            <Video color={isPartnerOnline ? '#4F46E5' : '#A0AEC0'} size={24} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleStartCall(amigo.id, amigo.username, 'audio')}
            disabled={!isPartnerOnline}
            style={[styles.headerButton, !isPartnerOnline ? styles.disabledButton : {}]}
          >
            <Phone color={isPartnerOnline ? '#4F46E5' : '#A0AEC0'} size={24} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, amigo, isPartnerOnline]);

  const renderMessage = useCallback(
    ({ item }) => <MessageBubble message={item} isMe={item.sender_id === userProfile.id} />,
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