import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { RunDuration } from '../types';

const OPTIONS: { value: RunDuration; label: string; description: string }[] = [
  { value: 20, label: '20', description: '~3.3km' },
  { value: 45, label: '45', description: '~7.5km' },
  { value: 90, label: '90', description: '~15km' },
];

interface Props {
  selected: RunDuration;
  onSelect: (d: RunDuration) => void;
}

export function DurationPicker({ selected, onSelect }: Props) {
  return (
    <View style={styles.container}>
      {OPTIONS.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.pill, selected === opt.value && styles.pillSelected]}
          onPress={() => onSelect(opt.value)}
          activeOpacity={0.7}
        >
          <Text style={[styles.label, selected === opt.value && styles.labelSelected]}>
            {opt.label}
          </Text>
          <Text style={[styles.unit, selected === opt.value && styles.unitSelected]}>
            min
          </Text>
          <Text style={[styles.description, selected === opt.value && styles.descriptionSelected]}>
            {opt.description}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
  },
  pill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: '#334155',
  },
  pillSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  label: {
    fontSize: 28,
    fontWeight: '700',
    color: '#94a3b8',
  },
  labelSelected: {
    color: '#ffffff',
  },
  unit: {
    fontSize: 12,
    color: '#64748b',
    marginTop: -2,
  },
  unitSelected: {
    color: '#bfdbfe',
  },
  description: {
    fontSize: 11,
    color: '#475569',
    marginTop: 4,
  },
  descriptionSelected: {
    color: '#dbeafe',
  },
});
