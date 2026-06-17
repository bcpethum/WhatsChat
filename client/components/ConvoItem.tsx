import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Avatar from './Avatar';
import { styles } from '@/assets/styles/ConvoItem.styles';
import { styles as msgStyles } from '@/assets/styles/MessagesScreen.styles';
import { Conversation } from '@/context/AppContext';

interface ConvoItemProps {
  conversation: Conversation;
  isSelected?: boolean;
}

export default function ConvoItem({ conversation, isSelected = false }: ConvoItemProps) {
  const router = useRouter();
  const { participant, lastMessage } = conversation;

  // Format timestamp helper
  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const now = new Date();
      
      const isToday = date.toDateString() === now.toDateString();
      if (isToday) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      
      const isYesterday = new Date(now.setDate(now.getDate() - 1)).toDateString() === date.toDateString();
      if (isYesterday) return 'Yesterday';

      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch (e) {
      return '';
    }
  };

  const handlePress = () => {
    router.push(`/chat/${conversation._id}`);
  };

  // Determine unread status
  const isUnread = lastMessage && lastMessage.sender !== 'current_user' && !lastMessage.read;

  const renderLastMessageText = () => {
    if (!lastMessage) return 'Start a new conversation';
    if (lastMessage.mediaUrl) {
      return '📷 Photo';
    }
    return lastMessage.text || '';
  };

  return (
    <TouchableOpacity
      style={[styles.row, isSelected && styles.rowSelected]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <Avatar
        uri={participant.avatar}
        name={participant.name}
        isOnline={participant.isOnline}
        size={52}
      />

      <View style={styles.info}>
        <View style={styles.topRow}>
          <View style={styles.nameCol}>
            <Text style={styles.name} numberOfLines={1}>
              {participant.name}
            </Text>
            <Text style={styles.handle} numberOfLines={1}>
              @{participant.handle}
            </Text>
          </View>
          <Text style={styles.time}>{formatTime(conversation.updatedAt)}</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
          <Text style={[styles.lastMsg, { flex: 1 }]} numberOfLines={1}>
            {renderLastMessageText()}
          </Text>
          {isUnread && (
            <View style={msgStyles.badge}>
              <Text style={msgStyles.badgeText}>1</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
