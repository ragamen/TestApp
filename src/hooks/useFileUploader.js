// src/hooks/useFileUploader.js
import { useCallback } from 'react';
import { Platform } from 'react-native';
import { pick, types, isCancel } from '@react-native-documents/picker';
import { supabase } from '../services/supabaseClient';
import { v4 as uuidv4 } from 'uuid';

const getBlobFromUriOrFile = async (input) => {
  if (Platform.OS === 'web') return input;
  const response = await fetch(input.uri);
  return await response.blob();
};

const useFileUploader = ({ socket, userProfile, activeChat }) => {
  const pickFile = useCallback(async () => {
    try {
      if (Platform.OS === 'web') {
        return new Promise((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.onchange = () => resolve(input.files[0] || null);
          input.click();
        });
      } else {
        const res = await pick({ type: [types.allFiles], copyTo: 'cachesDirectory' });
        if (!res || res.length === 0) return null;
        const file = res[0];
        return {
          uri: file.uri,
          name: file.name,
          type: file.mimeType || file.type,
          size: file.size,
        };
      }
    } catch (err) {
      if (Platform.OS !== 'web' && isCancel(err)) {
        console.log('Selección de archivo cancelada.');
      } else {
        console.error('❌ Error al seleccionar archivo:', err);
      }
      return null;
    }
  }, []);

  const uploadFileAndSendMessage = useCallback(async (file) => {
    if (!file || !userProfile || !activeChat || !socket) {
      console.error('❌ Faltan datos necesarios para enviar el archivo.');
      return;
    }

    const chatId = activeChat.chat_id;

    try {
      const fileBlob = await getBlobFromUriOrFile(file);
      const fileExtension = file.name.split('.').pop();
      const uniqueFileName = `${uuidv4()}.${fileExtension}`;
      const filePath = `chat_files/${chatId}/${uniqueFileName}`;

      const { error: uploadError } = await supabase.storage.from('chat_files').upload(filePath, fileBlob, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from('chat_files').getPublicUrl(filePath);
      const fileUrl = publicUrlData.publicUrl;

      const { data: message, error: insertError } = await supabase.from('messages').insert({
        chat_id: chatId,
        sender_id: userProfile.id,
        content: 'Archivo adjunto',
        type: 'file',
        file_url: fileUrl,
        file_name: file.name,
        file_mime_type: file.type,
        file_size: file.size,
      }).select().single();

      if (insertError) throw insertError;

      socket.emit('sendMessage', {
        chatId,
        message: { ...message, sender_id: userProfile.id, sender_username: userProfile.username },
        receiverId: activeChat.id,
      });

      console.log('✅ Archivo enviado correctamente');
    } catch (error) {
      console.error('❌ Error en la subida y envío:', error);
    }
  }, [userProfile, activeChat, socket]);

  return { pickFile, uploadFileAndSendMessage };
};

export default useFileUploader;
