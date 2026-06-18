import React, { useState, useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import { styles } from '@/assets/styles/StoryViewer.styles';
import { dummyStoriesData } from '@/assets/assets';

interface StoryViewerProps {
  storyGroup: typeof dummyStoriesData[0] | null;
  visible: boolean;
  onClose: () => void;
}

export default function StoryViewer({ storyGroup, visible, onClose }: StoryViewerProps) {
  if (!storyGroup) return null;

  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const stories = storyGroup.stories;
  const activeStory = stories[activeIndex];

  // Reset state when storyGroup changes or modal opens
  useEffect(() => {
    setActiveIndex(0);
    setProgress(0);
  }, [storyGroup, visible]);

  // Handle progress animation timer
  useEffect(() => {
    if (!visible || !storyGroup) return;

    // Clear any existing intervals
    if (progressInterval.current) clearInterval(progressInterval.current);

    setProgress(0);

    const duration = 4000; // 4 seconds per story
    const stepTime = 40; // update progress every 40ms
    const totalSteps = duration / stepTime;
    let currentStep = 0;

    progressInterval.current = setInterval(() => {
      currentStep++;
      const nextProgress = (currentStep / totalSteps) * 100;
      setProgress(Math.min(nextProgress, 100));

      if (currentStep >= totalSteps) {
        if (progressInterval.current) clearInterval(progressInterval.current);
        handleNext();
      }
    }, stepTime);

    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [activeIndex, storyGroup, visible]);

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(prev => prev - 1);
    } else {
      // Reset progress of the first story
      setProgress(0);
    }
  };

  const handleNext = () => {
    if (activeIndex < stories.length - 1) {
      setActiveIndex(prev => prev + 1);
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Progress Bar Indicators */}
        <View style={styles.progressRow}>
          {stories.map((_, index) => (
            <View key={index} style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width:
                      index === activeIndex
                        ? `${progress}%`
                        : index < activeIndex
                        ? '100%'
                        : '0%',
                  },
                ]}
              />
            </View>
          ))}
        </View>

        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.userRow}>
            <Avatar uri={storyGroup.user.avatar} name={storyGroup.user.name} size={38} />
            <View>
              <Text style={styles.userName}>{storyGroup.user.name}</Text>
              <Text style={styles.userHandle}>@{storyGroup.user.handle}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Large Media Image */}
        {activeStory && (
          <Image
            source={{ uri: activeStory.mediaUrl }}
            style={styles.media}
            contentFit="contain"
          />
        )}

        {/* Tap zones for going Back/Forward */}
        <View style={styles.tapZones}>
          <TouchableOpacity
            style={styles.tapHalf}
            onPress={handlePrev}
            activeOpacity={1}
          />
          <TouchableOpacity
            style={styles.tapHalf}
            onPress={handleNext}
            activeOpacity={1}
          />
        </View>
      </View>
    </Modal>
  );
}
