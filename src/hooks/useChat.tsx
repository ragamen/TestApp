// src/hooks/useChat.ts
import { useState, useEffect, useCallback } from 'react';
import { SupabaseClient } from '@supabase/supabase-js'; // Importar tipos de Supabase
import { supabase } from '../services/supabaseClient'; // Importar el cliente

// Definir la interfaz del mensaje
interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  status?: 'sending' | 'sent' | 'failed';
  type: 'text' | 'file';
  file_url?: string;
  file_name?: string;
  file_mime_type?: string;
  file_size?: number;
}

// Definir la interfaz de userProfile
interface UserProfile {
  id: string;
  username?: string;
  [key: string]: any; // Para propiedades adicionales
}

// Definir las opciones del hook
interface UseChatOptions {
  socket: any; // Ajusta el tipo según tu implementación de socket
  userProfile: UserProfile;
  chatId: string;
  partnerId: string;
}

// Definir el valor devuelto por el hook
interface UseChatReturn {
  messages: Message[];
  sendMessage: (content: string) => void;
  isLoading: boolean;
  isPartnerOnline: boolean;
  loadMoreMessages: () => void;
}

const useChat = ({ socket, userProfile, chatId, partnerId }: UseChatOptions): UseChatReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPartnerOnline, setIsPartnerOnline] = useState(false);

  // Carga inicial del historial desde Supabase
  const loadMessages = useCallback(async () => {
    if (!chatId) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  }, [chatId]);

  // Unirse al chat y manejar sockets
  const joinChatAndFetchHistory = useCallback(() => {
    if (!socket || !chatId || !userProfile?.id) return () => {};

    socket.emit('joinChat', { chatId, userId: userProfile.id });

    const handleChatHistory = (historyMessages: Message[]) => {
      console.log('✅ Historial de chat recibido del backend:', historyMessages.length);
      setMessages(historyMessages);
    };
    socket.on('chatHistory', handleChatHistory);

    socket.emit('registerUser', userProfile.id);
    socket.on('initialOnlineFriends', (friendStatuses: { [key: string]: boolean }) => {
      console.log('Amigos en línea:', friendStatuses);
      setIsPartnerOnline(!!friendStatuses[partnerId]);
    });

    socket.on('friendStatusUpdate', (data: { userId: string; isOnline: boolean }) => {
      if (data.userId === partnerId) {
        console.log(`Estado de ${partnerId}: ${data.isOnline ? 'en línea' : 'desconectado'}`);
        setIsPartnerOnline(data.isOnline);
      }
    });

    return () => {
      socket.off('chatHistory', handleChatHistory);
      socket.off('initialOnlineFriends');
      socket.off('friendStatusUpdate');
    };
  }, [socket, chatId, userProfile?.id, partnerId]);

  // Conexión y listeners del socket
  useEffect(() => {
    loadMessages();
    const cleanup = joinChatAndFetchHistory();

    if (!socket || !chatId || !userProfile?.id) return;

    const handleReceiveMessage = (message: Message) => {
      if (message.chat_id === chatId) {
        setMessages((prev) => {
          const exists = prev.some((msg) => msg.id === message.id);
          return exists ? prev : [message, ...prev];
        });
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      cleanup();
    };
  }, [socket, chatId, userProfile?.id, loadMessages, joinChatAndFetchHistory]);

  // Enviar mensaje
  const sendMessage = useCallback(
    (content: string) => {
      if (!content.trim() || !chatId || !userProfile?.id) return;

      const tempId = Date.now().toString() + Math.random().toString(36).substring(2, 9);
      const messageData: Message = {
        id: tempId,
        chat_id: chatId,
        sender_id: userProfile.id,
        content,
        created_at: new Date().toISOString(),
        status: 'sending',
        type: 'text',
      };

      socket.emit('sendMessage', messageData, (response: { id?: string }) => {
        console.log('Server response after message send:', response);
        if (response?.id) {
          setMessages((prev) =>
            prev.map((msg): Message =>
              msg.id === tempId ? { ...msg, id: response.id ?? tempId, status: 'sent' } : msg
            )
          );
        }
      });

      setMessages((prev) => [messageData, ...prev]);
    },
    [socket, chatId, userProfile?.id]
  );

  // Cargar más mensajes (paginación)
  const loadMoreMessages = useCallback(() => {
    console.log('Implementar paginación aquí...');
  }, []);

  return {
    messages,
    sendMessage,
    isLoading,
    isPartnerOnline,
    loadMoreMessages,
  };
};

export default useChat;