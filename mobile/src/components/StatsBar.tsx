import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatDistance, formatPace } from '../utils/distance';
import { formatDuration } from '../utils/routeUtils';
import type { RunStats } from '../types';

interface Props {
  stats: RunStats;
  durationMinutes: number;
}

export function StatsBar({ stats, durationMinutes }: Props) {
  const totalSeconds = durationMinutes * 60;
  const remainingSeconds = Math.max(0, totalSeconds - stats.elapsedSeconds);

  return (
    <View style={styles.container}>
      <StatCell
        value={formatDistance(stats.distanceCoveredMeters)}
        label="Distance"
      />
      <View style={styles.divider} />
      <StatCell
        value={`${formatPace(stats.currentPaceMinPerKm)}/km`}
        label="Pace"
      />
      <View style={styles.divider} />
      <StatCell
        value={formatDuration(remainingSeconds)}
        label="Remaining"
      />
    </View>
  );
}

function StatCell({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'rgba(15,23,42,0.92)',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f1f5f9',
  },
  label: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  divider: {
    width: 1,
    backgroundColor: '#334155',
    marginVertical: 4,
  },
});
