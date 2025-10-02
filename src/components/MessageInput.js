// src/components/MessageInput.js (REFACTORIZADO)

import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Send, Camera, Paperclip, Mic } from 'lucide-react-native';

// El componente espera:
// - onSend: Función que toma solo el texto (string)
// - onCameraPress: Función para manejar la cámara
// - onFilePress: Función para manejar el adjunto (la que llama al useFileUploader)
const MessageInput = ({ onSend, onCameraPress, onFilePress }) => {
    const [text, setText] = useState('');
    
    // 1. Lógica de Envío de Texto
    const handleSend = () => {
        const trimmedText = text.trim();
        if (!trimmedText) return;

        // 🚨 Llamar a onSend con el texto
        onSend(trimmedText); 
        
        setText('');
    };

    // 2. Lógica de Adjunto de Archivo
    // 🚨 Esta función ahora DELEGA la acción de abrir el selector al prop onFilePress.
    // La lógica de subir el archivo y enviar el mensaje con archivo se queda en ChatDetailScreen.
    const handleFileAttach = () => {
        if (onFilePress) {
            // Llama a la función handleAttachFile de ChatDetailScreen
            onFilePress(); 
        }
    };
    
    // Lógica para enviar al presionar Enter/Return en el teclado
    const handleKeyPress = ({ nativeEvent }) => {
        if (nativeEvent.key === 'Enter' && !nativeEvent.shiftKey && text.length > 0) {
            handleSend();
            // Evita el salto de línea por defecto
            return true; 
        }
        return false;
    };


    return (
        <View style={styles.container}>
            {/* Botones de Archivo y Cámara */}
            <TouchableOpacity onPress={handleFileAttach} style={styles.iconButton}>
                <Paperclip color="#6B7280" size={24} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onCameraPress} style={styles.iconButton}>
                <Camera color="#6B7280" size={24} />
            </TouchableOpacity>

            {/* Campo de Texto */}
            <View style={styles.inputWrapper}>
                <TextInput
                    style={styles.input}
                    value={text}
                    onChangeText={setText}
                    placeholder="Escribe un mensaje..."
                    multiline={true}
                    // onKeyPress={Platform.OS === 'web' ? handleKeyPress : undefined} // Para manejo avanzado en web/desktop
                />
            </View>
            
            {/* Botón de Enviar (o Micrófono si no hay texto) */}
            <TouchableOpacity 
                onPress={handleSend} 
                style={[styles.iconButton, styles.sendButton, text.length > 0 ? styles.active : {}]}
                disabled={text.length === 0}
            >
                {text.length > 0 ? (
                    <Send color="white" size={20} />
                ) : (
                    <Mic color="#6B7280" size={24} />
                )}
            </TouchableOpacity>
        </View>
    );
};
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: 'white',
    alignItems: 'flex-end', // Alinea los botones con el input multilínea
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  iconButton: {
    padding: 8,
    alignSelf: 'flex-end', // Alinea con la parte inferior del input
  },
  inputWrapper: {
    flex: 1,
    maxHeight: 120, // Limita el crecimiento del input multilínea
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginHorizontal: 8,
    justifyContent: 'center',
  },
  input: {
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 16,
    color: '#1F2937',
  },
  sendButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  active: {
    backgroundColor: '#3B82F6', // Color azul para el botón de enviar activo
  }
});

export default MessageInput;