// src/hooks/useFileUploader.ts
import { useCallback } from 'react';
import { Platform, NativeModules } from 'react-native';
import { supabase } from '../services/supabaseClient';
import { v4 as uuidv4 } from 'uuid';

const { FilePickerManager } = NativeModules;

// Interfaz de archivo
interface FileData {
  uri: string;
  name: string;
  type?: string;
  size?: number;
}

// Interfaz de chat activo
interface ActiveChat {
  chat_id: string;
  id: string; // Para receiverId
  [key: string]: any;
}

// Interfaz de usuario
interface UserProfile {
  id: string;
  username?: string;
  [key: string]: any;
}

// Opciones del hook
interface UseFileUploaderOptions {
  socket: any;
  userProfile: UserProfile;
  activeChat: ActiveChat;
}

// Retorno del hook
interface UseFileUploaderReturn {
  pickFile: () => Promise<FileData | null>;
  uploadFileAndSendMessage: (file: FileData) => Promise<void>;
}

// Función para convertir URI en Blob
const getBlobFromUriOrFile = async (input: FileData): Promise<Blob> => {
  if (Platform.OS === 'web') return input as any as Blob; // Parche para web
  const response = await fetch(input.uri);
  return await response.blob();
};

const useFileUploader = ({ socket, userProfile, activeChat }: UseFileUploaderOptions): UseFileUploaderReturn => {
  
  // Seleccionar archivo
  const pickFile = useCallback(async (): Promise<FileData | null> => {
    try {
      if (Platform.OS === 'web') {
        return new Promise((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.onchange = () => {
            if (input.files?.[0]) {
              resolve({
                uri: URL.createObjectURL(input.files[0]),
                name: input.files[0].name,
                type: input.files[0].type,
                size: input.files[0].size,
              });
            } else resolve(null);
          };
          input.click();
        });
      } else {
        return new Promise((resolve, reject) => {
          FilePickerManager.showFilePicker(
            {
              multiple: false,
              type: [
                'image/*',
                'video/*',
                'application/pdf',
                'text/plain',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              ],
            },
            (response: any) => {
              if (response.didCancel) {
                resolve(null);
              } else if (response.length > 0) {
                const file = response[0];
                resolve({
                  uri: file.uri,
                  name: file.fileName || file.name,
                  type: file.type,
                  size: file.fileSize || file.size,
                });
              } else {
                resolve(null);
              }
            },
            (error: any) => {
              console.error('❌ Error al seleccionar archivo:', error);
              reject(error);
            }
          );
        });
      }
    } catch (err) {
      console.error('❌ Error al seleccionar archivo:', err);
      return null;
    }
  }, []);

  // Subir archivo y enviar mensaje
  const uploadFileAndSendMessage = useCallback(async (file: FileData): Promise<void> => {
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

      const { error: uploadError } = await supabase.storage
        .from('chat_files')
        .upload(filePath, fileBlob, {
          contentType: file.type,
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from('chat_files').getPublicUrl(filePath);
      const fileUrl = publicUrlData.publicUrl;

      const { data: message, error: insertError } = await supabase
        .from('messages')
        .insert({
          chat_id: chatId,
          sender_id: userProfile.id,
          content: 'Archivo adjunto',
          type: 'file',
          file_url: fileUrl,
          file_name: file.name,
          file_mime_type: file.type,
          file_size: file.size,
        })
        .select()
        .single();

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

  return {
    pickFile,
    uploadFileAndSendMessage,
  };
};

export default useFileUploader;