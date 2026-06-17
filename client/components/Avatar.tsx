import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { styles } from '@/assets/styles/Avatar.styles';
import { Colors } from '@/constants/Colors';

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  isOnline?: boolean;
}

export default function Avatar({ uri, name = '?', size = 48, isOnline = false }: AvatarProps) {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const circleStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: Colors.primaryContainer,
  };

  const textStyle = {
    fontSize: size * 0.4,
    color: Colors.onPrimaryContainer || '#fff',
  };

  const indicatorSize = size * 0.26;
  const indicatorStyle = {
    width: indicatorSize,
    height: indicatorSize,
    borderRadius: indicatorSize / 2,
    backgroundColor: Colors.online,
    bottom: 0,
    right: 0,
  };

  return (
    <View style={[styles.root, { width: size, height: size }]}>
      <View style={[styles.circle, circleStyle]}>
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <Text style={[styles.initials, textStyle]}>{initials}</Text>
        )}
      </View>
      {isOnline && <View style={[styles.indicator, indicatorStyle]} />}
    </View>
  );
}
