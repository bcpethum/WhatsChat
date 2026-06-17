import React from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '@/assets/styles/Bubble.styles';
import { Colors } from '@/constants/Colors';
import { Message } from '@/context/AppContext';

interface BubbleProps {
  message: Message;
  showSenderName?: boolean;
  senderName?: string;
}

export default function Bubble({ message, showSenderName = false, senderName }: BubbleProps) {
  const isMe = message.sender === 'current_user';

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <View style={[styles.row, isMe ? styles.rowMe : styles.rowThem]}>
      <View
        style={[
          styles.bubble,
          isMe ? styles.bubbleMe : styles.bubbleThem,
          isMe ? { backgroundColor: Colors.primary } : { backgroundColor: Colors.surfaceHigh }
        ]}
      >
        {/* Sender Name for Group Chats if requested */}
        {showSenderName && senderName && !isMe && (
          <Text style={styles.senderName}>{senderName}</Text>
        )}

        {/* Media Content */}
        {message.mediaUrl && (
          <View style={styles.mediaWrapper}>
            <Image
              source={{ uri: message.mediaUrl }}
              style={styles.mediaImage}
              contentFit="cover"
              transition={200}
            />
          </View>
        )}

        {/* Text Content */}
        {message.text && (
          <Text style={[styles.msgText, isMe ? styles.msgTextMe : styles.msgTextThem]}>
            {message.text}
          </Text>
        )}

        {/* Footer info (time & read ticks) */}
        <View style={[styles.footer, isMe ? styles.footerRight : styles.footerLeft]}>
          <Text style={[styles.timeText, isMe ? styles.timeMe : styles.timeThem]}>
            {formatTime(message.createdAt)}
          </Text>
          {isMe && (
            <Ionicons
              name={message.read ? "checkmark-done" : "checkmark"}
              size={15}
              color={message.read ? "#8c99fc" : `${Colors.onPrimary}88`}
            />
          )}
        </View>
      </View>
    </View>
  );
}
