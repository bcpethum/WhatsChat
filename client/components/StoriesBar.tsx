import React from 'react';
import { ScrollView, TouchableOpacity, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import { styles } from '@/assets/styles/StoriesBar.styles';
import { Colors } from '@/constants/Colors';
import { dummyStoriesData } from '@/assets/assets';

interface StoriesBarProps {
  onStoryPress: (storyGroup: typeof dummyStoriesData[0]) => void;
  onAddStoryPress?: () => void;
}

export default function StoriesBar({ onStoryPress, onAddStoryPress }: StoriesBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {/* Add status item */}
      <TouchableOpacity style={styles.storyItem} onPress={onAddStoryPress} activeOpacity={0.7}>
        <View style={styles.addCircle}>
          <Ionicons name="add" size={24} color={Colors.outline} />
        </View>
        <Text style={styles.label} numberOfLines={1}>
          My Status
        </Text>
      </TouchableOpacity>

      {/* Stories list */}
      {dummyStoriesData.map((item) => (
        <TouchableOpacity
          key={item.user._id}
          style={styles.storyItem}
          onPress={() => onStoryPress(item)}
          activeOpacity={0.7}
        >
          <View style={styles.storyRing}>
            <Avatar uri={item.user.avatar} name={item.user.name} size={48} />
          </View>
          <Text style={styles.label} numberOfLines={1}>
            {item.user.name.split(' ')[0]}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
