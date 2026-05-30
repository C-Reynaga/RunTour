import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RunMap } from '../src/components/RunMap';
import { StatsBar } from '../src/components/StatsBar';
import { AudioStatusIndicator } from '../src/components/AudioStatusIndicator';
import { useLocationTracking } from '../src/hooks/useLocationTracking';
import { useProximityTrigger } from '../src/hooks/useProximityTrigger';
import { useAudioQueue } from '../src/hooks/useAudioQueue';
import { useNarrationPrefetch } from '../src/hooks/useNarrationPrefetch';
import { useRunTimer } from '../src/hooks/useRunTimer';
import { useRunStore } from '../src/stores/runStore';
import type { POI } from '../src/types';

export default function RunScreen() {
  const router = useRouter();
  const {
    route,
    selectedVoice,
    selectedDuration,
    isRunning,
    startedAt,
    triggeredPoiIds,
    startRun,
    updatePosition,
    updateStats,
    markPoiTriggered,
    endRun,
  } = useRunStore();

  const positionHistory = useRef<{ lat: number; lng: number }[]>([]);

  const { location } = useLocationTracking(isRunning);
  const { enqueue, stopAll, isPlaying, currentPoiId, currentPoiName } = useAudioQueue();
  const triggeredCount = triggeredPoiIds.size;

  const { getCachedAudio } = useNarrationPrefetch(
    route?.pois ?? [],
    selectedVoice,
    triggeredCount
  );

  const stats = useRunTimer(isRunning, startedAt, positionHistory.current);

  // Sync stats to store
  useEffect(() => {
    updateStats(stats);
  }, [stats, updateStats]);

  // Track position history for pace calculation
  useEffect(() => {
    if (location && isRunning) {
      updatePosition(location);
      positionHistory.current = [...positionHistory.current, location];
      // Keep last 100 positions to avoid memory bloat
      if (positionHistory.current.length > 100) {
        positionHistory.current = positionHistory.current.slice(-100);
      }
    }
  }, [location, isRunning, updatePosition]);

  // Start the run on mount
  useEffect(() => {
    if (!route || !selectedVoice) {
      router.replace('/');
      return;
    }
    startRun();
  }, []);

  // Auto-end run when time is up
  useEffect(() => {
    if (!isRunning || !startedAt) return;
    const timeoutMs = selectedDuration * 60 * 1000;
    const elapsed = Date.now() - startedAt;
    const remaining = timeoutMs - elapsed;
    if (remaining <= 0) {
      handleEndRun();
      return;
    }
    const timer = setTimeout(handleEndRun, remaining);
    return () => clearTimeout(timer);
  }, [isRunning, startedAt, selectedDuration]);

  const handlePOITriggered = useCallback(
    (poi: POI) => {
      markPoiTriggered(poi.id);

      const cached = getCachedAudio(poi.id);
      if (cached) {
        enqueue({
          poiId: poi.id,
          audioBase64: cached.audioBase64,
          poiName: poi.name,
        });
      }
    },
    [markPoiTriggered, getCachedAudio, enqueue]
  );

  useProximityTrigger(location, route?.pois ?? [], triggeredPoiIds, handlePOITriggered);

  function handleEndRun() {
    stopAll();
    endRun();
    router.replace('/summary');
  }

  function confirmStop() {
    Alert.alert('End Run?', 'Are you sure you want to stop your tour?', [
      { text: 'Keep Running', style: 'cancel' },
      { text: 'Stop Tour', style: 'destructive', onPress: handleEndRun },
    ]);
  }

  if (!route) return null;

  return (
    <View style={styles.container}>
      {/* Full-screen map */}
      <RunMap
        polyline={route.polyline}
        pois={route.pois}
        userLocation={location}
        triggeredPoiIds={triggeredPoiIds}
        activePOIId={currentPoiId}
        followUser
      />

      {/* Bottom overlay */}
      <SafeAreaView style={styles.overlay} edges={['bottom']}>
        {/* Audio indicator */}
        <AudioStatusIndicator isPlaying={isPlaying} poiName={currentPoiName} />

        {/* Stats bar */}
        <StatsBar stats={stats} durationMinutes={selectedDuration} />

        {/* Stop button */}
        <View style={styles.stopContainer}>
          <TouchableOpacity style={styles.stopButton} onPress={confirmStop} activeOpacity={0.8}>
            <Text style={styles.stopText}>Stop Tour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* POI count badge */}
      <View style={styles.poiBadge}>
        <Text style={styles.poiBadgeText}>
          {triggeredPoiIds.size} / {route.pois.length} sites
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  stopContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: 'rgba(15,23,42,0.92)',
  },
  stopButton: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  stopText: {
    color: '#94a3b8',
    fontWeight: '600',
    fontSize: 16,
  },
  poiBadge: {
    position: 'absolute',
    top: 56,
    right: 16,
    backgroundColor: 'rgba(15,23,42,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  poiBadgeText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
});
