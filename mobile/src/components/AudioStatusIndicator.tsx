import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface Props {
  isPlaying: boolean;
  poiName: string | null;
}

export function AudioStatusIndicator({ isPlaying, poiName }: Props) {
  if (!isPlaying || !poiName) return null;

  return (
    <View style={styles.container}>
      <View style={styles.waveContainer}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.bar, { opacity: 0.6 + i * 0.2 }]} />
        ))}
      </View>
      <Text style={styles.text} numberOfLines={1}>
        {poiName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderTopWidth: 1,
    borderTopColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 10,
  },
  waveContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 16,
  },
  bar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: '#3b82f6',
    height: 12,
  },
  text: {
    flex: 1,
    fontSize: 13,
    color: '#93c5fd',
    fontStyle: 'italic',
  },
});
