// src/hooks/useChat.js
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';

/**
 * Hook para manejar la lógica de mensajería básica y la conexión de sockets 
 * para una única sala de chat (ChatDetailScreen).
 */
const useChat = ({ socket, userProfile, chatId, partnerId }) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPartnerOnline, setIsPartnerOnline] = useState(false); // Añadido para estado en línea

  // Carga inicial del historial desde Supabase
  const loadMessages = useCallback(async () => {
    if (!chatId) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: false }); // Orden descendente para FlatList inverted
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
    if (!socket || !chatId || !userProfile?.id) return;

    // Unirse a la sala
    socket.emit('joinChat', { chatId, userId: userProfile.id });

    // Escuchar historial del backend (opcional, si el backend lo envía)
    const handleChatHistory = (historyMessages) => {
      console.log('✅ Historial de chat recibido del backend:', historyMessages.length);
      setMessages(historyMessages);
    };
    socket.on('chatHistory', handleChatHistory);

    // Manejar estado en línea
    socket.emit('registerUser', userProfile.id);
    socket.on('initialOnlineFriends', (friendStatuses) => {
      console.log('Amigos en línea:', friendStatuses);
      setIsPartnerOnline(!!friendStatuses[partnerId]);
    });

    socket.on('friendStatusUpdate', (data) => {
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
    loadMessages(); // Carga inicial desde Supabase
    const cleanup = joinChatAndFetchHistory();

    if (!socket || !chatId || !userProfile?.id) return;

    const handleReceiveMessage = (message) => {
      if (message.chat_id === chatId) {
        setMessages((prev) => {
          const exists = prev.some((msg) => msg.id === message.id);
          return exists ? prev : [message, ...prev]; // Añadir al inicio para FlatList inverted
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
    (content) => {
      if (!content.trim() || !chatId || !userProfile?.id) return;

      const tempId = Date.now().toString() + Math.random().toString(36).substring(2, 9);
      const messageData = {
        id: tempId,
        chat_id: chatId,
        sender_id: userProfile.id,
        content,
        created_at: new Date().toISOString(),
        status: 'sending',
        type: 'text',
      };

      socket.emit('sendMessage', messageData, (response) => {
        console.log('Server response after message send:', response);
        // Actualizar estado con ID real si el backend lo devuelve
        if (response?.id) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === tempId ? { ...msg, id: response.id, status: 'sent' } : msg
            )
          );
        }
      });

      // Actualización optimista
      setMessages((prev) => [messageData, ...prev]);
    },
    [socket, chatId, userProfile?.id]
  );

  // Cargar más mensajes (paginación)
  const loadMoreMessages = useCallback(() => {
    console.log('Implementar paginación aquí...');
    // Aquí puedes añadir lógica para cargar más mensajes desde Supabase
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