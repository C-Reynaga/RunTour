import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import MapView, { Polyline, Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRunStore } from '../src/stores/runStore';
import { formatDistance, formatPace } from '../src/utils/distance';
import { formatDuration, decodePolyline, toMapCoords } from '../src/utils/routeUtils';

export default function SummaryScreen() {
  const router = useRouter();
  const { summary, resetRun } = useRunStore();

  if (!summary) {
    router.replace('/');
    return null;
  }

  const { route, stats, visitedPois, startedAt, endedAt, voice } = summary;
  const routeCoords = toMapCoords(decodePolyline(route.polyline));

  // Fit map to route bounds
  const lats = routeCoords.map((c) => c.latitude);
  const lngs = routeCoords.map((c) => c.longitude);
  const region = {
    latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
    longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    latitudeDelta: (Math.max(...lats) - Math.min(...lats)) * 1.4,
    longitudeDelta: (Math.max(...lngs) - Math.min(...lngs)) * 1.4,
  };

  function handleRunAgain() {
    resetRun();
    router.replace('/');
  }

  const durationActual = Math.floor((endedAt - startedAt) / 1000);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Tour Complete</Text>
          <Text style={styles.subtitle}>Great run in {voice.name}'s company</Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard value={formatDistance(stats.distanceCoveredMeters)} label="Distance" />
          <StatCard value={formatDuration(durationActual)} label="Duration" />
          <StatCard value={`${formatPace(stats.currentPaceMinPerKm)}/km`} label="Avg Pace" />
        </View>

        {/* Mini map */}
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={region}
            provider="google"
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            customMapStyle={MINIMAL_DARK_STYLE}
            pointerEvents="none"
          >
            <Polyline coordinates={routeCoords} strokeColor="#3b82f6" strokeWidth={3} />
            {visitedPois.map((poi) => (
              <Marker
                key={poi.id}
                coordinate={{ latitude: poi.location.lat, longitude: poi.location.lng }}
                pinColor="#f59e0b"
              />
            ))}
          </MapView>
        </View>

        {/* Visited POIs */}
        {visitedPois.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              {visitedPois.length} landmark{visitedPois.length !== 1 ? 's' : ''} visited
            </Text>
            {visitedPois.map((poi) => (
              <View key={poi.id} style={styles.poiRow}>
                <Text style={styles.poiDot}>●</Text>
                <Text style={styles.poiName}>{poi.name}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.runAgainButton} onPress={handleRunAgain} activeOpacity={0.8}>
            <Text style={styles.runAgainText}>Run Again</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  scroll: { flex: 1 },
  content: { padding: 24, paddingBottom: 40 },
  header: { marginBottom: 24 },
  title: { fontSize: 30, fontWeight: '800', color: '#f1f5f9', letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: '#64748b', marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statValue: { fontSize: 20, fontWeight: '700', color: '#f1f5f9' },
  statLabel: { fontSize: 11, color: '#64748b', marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  mapContainer: {
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  map: { flex: 1 },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  poiRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  poiDot: { color: '#f59e0b', fontSize: 8 },
  poiName: { color: '#cbd5e1', fontSize: 15 },
  actions: { gap: 12 },
  runAgainButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  runAgainText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});

const MINIMAL_DARK_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0c2340' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
