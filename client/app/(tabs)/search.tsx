import { dummyUsers } from '@/assets/assets';
import { styles } from '@/assets/styles/SearchScreen.styles';
import Avatar from '@/components/Avatar';
import { Colors } from '@/constants/Colors';
import { useApp } from '@/context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SearchScreen() {
  const router = useRouter();
  const { currentUser, getOrCreateConversation } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = dummyUsers.filter((u) => {
    // Exclude current logged in user
    if (u.email.toLowerCase() === currentUser.email.toLowerCase() || u.handle.toLowerCase() === currentUser.handle.toLowerCase()) {
      return false;
    }
    // Filter based on search query
    const matchQuery =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.handle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchQuery;
  });

  const handleStartChat = (user: typeof dummyUsers[0]) => {
    // Map dummyUsers ID/format to fit context conversation participant format
    const mappedParticipant = {
      _id: user._id.startsWith('user_') ? user._id : `user_${user._id}`,
      name: user.name,
      email: user.email,
      handle: user.handle,
      avatar: user.avatar,
      isOnline: user.isOnline,
      lastSeen: user.lastSeen,
      bio: user.bio || 'Hey there! I am using ChatApp.',
    };

    const conversationId = getOrCreateConversation(mappedParticipant);
    router.push(`/chat/${conversationId}`);
  };

  return (
    <SafeAreaView style={[styles.safe, { flex: 1, backgroundColor: Colors.surface }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Search Users</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={Colors.outline} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or @username..."
          placeholderTextColor={Colors.outlineVariant}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.outline} />
          </TouchableOpacity>
        )}
      </View>

      {/* Users List */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.userRow}
            onPress={() => handleStartChat(item)}
            activeOpacity={0.7}
          >
            <Avatar uri={item.avatar} name={item.name} size={48} isOnline={item.isOnline} />
            <View style={styles.userInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.userName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.userHandle}>@{item.handle}</Text>
              </View>
              <Text style={styles.userEmail} numberOfLines={1}>
                {item.email}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.outlineVariant} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No users found matching your search.</Text>
        }
      />
    </SafeAreaView>
  );
}