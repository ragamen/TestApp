// src/components/MessageBubble.tsx
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

interface Message {
  content: string;
  content_type: 'text' | 'image';
  created_at: string;
}
interface MessageBubbleProps {
  message: {
    id: string | number;
    sender_id: string;
    content: string;
    content_type?: 'image' | 'text'; // Hacerlo opcional si es el caso
    created_at?: string;
    [key: string]: any;
  };
  isMe: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isMe }) => {
  const isImage = message.content_type === 'image';

  return (
    <View style={[styles.container, isMe ? styles.myMessage : styles.theirMessage]}>
      {isImage ? (
        <Image
          source={{ uri: message.content }}
          style={styles.image}
          resizeMode="contain"
        />
      ) : (
        <Text style={[styles.text, isMe ? styles.myText : styles.theirText]}>
          {message.content}
        </Text>
      )}
      <Text style={styles.timestamp}>
        {new Date(message.created_at ?? '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    maxWidth: '80%', marginVertical: 5, marginHorizontal: 10, padding: 10, borderRadius: 10,
  },
  myMessage: { alignSelf: 'flex-end', backgroundColor: '#4F46E5' },
  theirMessage: { alignSelf: 'flex-start', backgroundColor: '#E5E7EB' },
  text: { fontSize: 16 },
  myText: { color: '#FFFFFF' },
  theirText: { color: '#1F2937' },
  timestamp: { fontSize: 12, color: '#6B7280', marginTop: 5, alignSelf: 'flex-end' },
  image: { width: 200, height: 200, borderRadius: 10 },
});

export default MessageBubble;