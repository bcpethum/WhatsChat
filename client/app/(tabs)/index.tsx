import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '@/assets/styles/MessagesScreen.styles';
import { Colors } from '@/constants/Colors';
import { useApp } from '@/context/AppContext';
import ConvoItem from '@/components/ConvoItem';
import StoriesBar from '@/components/StoriesBar';
import StoryViewer from '@/components/StoryViewer';
import { dummyStoriesData } from '@/assets/assets';

export default function ChatsIndex() {
  const { conversations } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStoryGroup, setActiveStoryGroup] = useState<typeof dummyStoriesData[0] | null>(null);
  const [storyViewerVisible, setStoryViewerVisible] = useState(false);

  const filteredConvos = conversations.filter(
    (c) =>
      c.participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.participant.handle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStoryPress = (storyGroup: typeof dummyStoriesData[0]) => {
    setActiveStoryGroup(storyGroup);
    setStoryViewerVisible(true);
  };

  const handleAddStory = () => {
    Alert.alert('Status Update', 'Status updates from the camera or gallery will be uploaded here.');
  };

  const renderHeader = () => (
    <View>
      {/* Stories bar */}
      <StoriesBar onStoryPress={handleStoryPress} onAddStoryPress={handleAddStory} />
      <View style={styles.divider} />
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { flex: 1, backgroundColor: Colors.surfaceLowest }]}>
      {/* Main Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Chats</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="camera-outline" size={20} color={Colors.onSurface} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="ellipsis-vertical" size={20} color={Colors.onSurface} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={Colors.outline} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search conversation..."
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

      {/* Conversations List */}
      <FlatList
        data={filteredConvos}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <ConvoItem conversation={item} />}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubble-ellipses-outline" size={48} color={Colors.outlineVariant} />
            <Text style={styles.emptyTitle}>No chats found</Text>
            <Text style={styles.emptySubtitle}>Try searching for a different name or handle.</Text>
          </View>
        }
      />

      {/* Story Viewer Modal */}
      <StoryViewer
        storyGroup={activeStoryGroup}
        visible={storyViewerVisible}
        onClose={() => setStoryViewerVisible(false)}
      />
    </SafeAreaView>
  );
}