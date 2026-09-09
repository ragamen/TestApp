// src/components/MessageInput.tsx
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Send, Camera, Paperclip, Mic } from 'lucide-react-native';

interface MessageInputProps {
  onSend: (text: string) => void;
  onCameraPress: () => void;
  onFilePress: () => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSend, onCameraPress, onFilePress }) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    const trimmedText = text.trim();
    if (!trimmedText) return;

    onSend(trimmedText); 
    setText('');
  };

  const handleFileAttach = () => {
    if (onFilePress) {
      onFilePress();
    }
  };
  
  const handleKeyPress = (e: any) => {
    if (e.nativeEvent.key === 'Enter' && text.length > 0) {
      handleSend();
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleFileAttach} style={styles.iconButton}>
        <Paperclip color="#6B7280" size={24} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onCameraPress} style={styles.iconButton}>
        <Camera color="#6B7280" size={24} />
      </TouchableOpacity>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Escribe un mensaje..."
          multiline={true}
          onKeyPress={Platform.OS === 'web' ? handleKeyPress : undefined}
        />
      </View>
      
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
    flexDirection: 'row', padding: 10, backgroundColor: 'white', alignItems: 'flex-end',
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },
  iconButton: { padding: 8, alignSelf: 'flex-end' },
  inputWrapper: {
    flex: 1, maxHeight: 120, borderRadius: 20, backgroundColor: '#F3F4F6',
    marginHorizontal: 8, justifyContent: 'center',
  },
  input: {
    paddingHorizontal: 15, paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 16, color: '#1F2937',
  },
  sendButton: {
    backgroundColor: '#F3F4F6', borderRadius: 20, width: 40, height: 40,
    justifyContent: 'center', alignItems: 'center',
  },
  active: { backgroundColor: '#3B82F6' },
});

export default MessageInput;