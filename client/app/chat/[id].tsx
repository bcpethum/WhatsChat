import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { styles } from '@/assets/styles/ChatScreen.styles';
import { Colors } from '@/constants/Colors';
import { useApp } from '@/context/AppContext';
import Bubble from '@/components/Bubble';
import Avatar from '@/components/Avatar';
import CallModal, { CallType } from '@/components/CallModal';

export default function ChatDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { conversations, messages, sendMessage } = useApp();
  
  const [inputText, setInputText] = useState('');
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null);
  const [activeCall, setActiveCall] = useState<CallType | null>(null);
  
  const flatListRef = useRef<FlatList>(null);

  const convo = conversations.find((c) => c._id === id);

  useEffect(() => {
    // Scroll to end when entering
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: false });
    }, 100);
  }, []);

  if (!convo) {
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.emptyText}>Conversation not found</Text>
        <TouchableOpacity style={{ marginTop: 12 }} onPress={() => router.back()}>
          <Text style={{ color: Colors.primary, fontWeight: '600' }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { participant } = convo;
  const convoMessages = messages.filter((m) => m.conversationId === convo._id);

  const handleSend = () => {
    if (!inputText.trim() && !selectedMediaUrl) return;

    sendMessage(convo._id, inputText.trim() || undefined, selectedMediaUrl || undefined);
    setInputText('');
    setSelectedMediaUrl(null);

    // Smooth scroll to end
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleAttachMockImage = () => {
    // Grab a random image from picsum to mock the photo capture / attachment
    const randomId = Math.floor(Math.random() * 1000);
    const mockUrl = `https://picsum.photos/id/${randomId}/800/1200`;
    setSelectedMediaUrl(mockUrl);
    Alert.alert('Image Attached', 'A mock image has been selected. Press Send to share it!');
  };

  const isSendDisabled = !inputText.trim() && !selectedMediaUrl;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>

        <Avatar uri={participant.avatar} name={participant.name} size={40} isOnline={participant.isOnline} />

        <View style={styles.headerInfo}>
          <Text style={styles.headerName} numberOfLines={1}>
            {participant.name}
          </Text>
          <Text style={styles.headerSub}>
            {participant.isOnline ? 'online' : 'offline'}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerBtn}
            activeOpacity={0.7}
            onPress={() => setActiveCall('audio')}
          >
            <Ionicons name="call-outline" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            activeOpacity={0.7}
            onPress={() => setActiveCall('video')}
          >
            <Ionicons name="videocam-outline" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages Board */}
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={convoMessages}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <Bubble message={item} />}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="chatbubbles-outline" size={48} color={Colors.outlineVariant} />
              <Text style={styles.emptyText}>No messages yet. Say hello!</Text>
            </View>
          }
        />

        {/* Input Bar */}
        <View style={styles.inputBar}>
          {/* Mock image thumbnail preview */}
          {selectedMediaUrl && (
            <View style={styles.mediaPreview}>
              <Image source={{ uri: selectedMediaUrl }} style={styles.mediaThumb} />
              <TouchableOpacity
                style={styles.mediaRemove}
                onPress={() => setSelectedMediaUrl(null)}
                activeOpacity={0.7}
              >
                <Ionicons name="close-circle" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.inputRow}>
            {/* Attachment Trigger */}
            <TouchableOpacity
              style={styles.attachBtn}
              onPress={handleAttachMockImage}
              activeOpacity={0.7}
            >
              <Ionicons name="images-outline" size={22} color={Colors.primary} />
            </TouchableOpacity>

            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor={Colors.outlineVariant}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />

            {/* Send Button */}
            <TouchableOpacity
              style={[
                styles.sendBtn,
                isSendDisabled ? styles.sendBtnDisabled : null,
                { backgroundColor: Colors.primary },
              ]}
              disabled={isSendDisabled}
              onPress={handleSend}
              activeOpacity={0.8}
            >
              <Ionicons name="send" size={16} color={Colors.onPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Call / Video modal */}
      {activeCall && (
        <CallModal
          visible={!!activeCall}
          type={activeCall}
          participantName={participant.name}
          participantAvatar={participant.avatar}
          onClose={() => setActiveCall(null)}
        />
      )}
    </SafeAreaView>
  );
}