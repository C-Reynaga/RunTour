import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { fetchRoute } from '../src/api/routeApi';
import { fetchVoices } from '../src/api/voiceApi';
import { DurationPicker } from '../src/components/DurationPicker';
import { VoiceSelector } from '../src/components/VoiceSelector';
import { useRunStore } from '../src/stores/runStore';
import type { RunDuration } from '../src/types';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();
  const {
    selectedDuration,
    selectedVoice,
    setDuration,
    setVoice,
    setRoute,
    setLoadingRoute,
    setRouteError,
    isLoadingRoute,
    resetRun,
  } = useRunStore();

  const [cityName, setCityName] = useState<string>('Your City');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const { data: voicesData, isLoading: loadingVoices } = useQuery({
    queryKey: ['voices'],
    queryFn: fetchVoices,
  });

  useEffect(() => {
    resetRun();
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coords = { lat: loc.coords.latitude, lng: loc.coords.longitude };
      setUserLocation(coords);

      try {
        const [place] = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        if (place?.city) setCityName(place.city);
        else if (place?.region) setCityName(place.region);
      } catch {}
    })();
  }, []);

  async function handleStartTour() {
    if (!userLocation) {
      Alert.alert('Location Required', 'Waiting for your location. Please try again.');
      return;
    }
    if (!selectedVoice) {
      Alert.alert('Choose a Voice', 'Please select a guide voice before starting.');
      return;
    }

    setLoadingRoute(true);
    try {
      const result = await fetchRoute({
        location: userLocation,
        durationMinutes: selectedDuration,
      });
      setRoute(result.route);
      router.push('/run');
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not generate route';
      setRouteError(message);
      Alert.alert('Route Error', `Failed to create your run: ${message}`);
    }
  }

  const voices = voicesData?.voices ?? [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appName}>RunTour</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationDot}>📍</Text>
            <Text style={styles.cityName}>{cityName}</Text>
          </View>
        </View>

        {/* Duration Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>How long do you have?</Text>
          <DurationPicker
            selected={selectedDuration}
            onSelect={(d: RunDuration) => setDuration(d)}
          />
        </View>

        {/* Voice Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Choose your guide</Text>
          {loadingVoices ? (
            <ActivityIndicator color="#3b82f6" style={styles.voiceLoading} />
          ) : (
            <VoiceSelector
              voices={voices}
              selected={selectedVoice}
              onSelect={setVoice}
            />
          )}
        </View>

        {/* Start Button */}
        <TouchableOpacity
          style={[
            styles.startButton,
            (!userLocation || !selectedVoice || isLoadingRoute) && styles.startButtonDisabled,
          ]}
          onPress={handleStartTour}
          disabled={!userLocation || !selectedVoice || isLoadingRoute}
          activeOpacity={0.8}
        >
          {isLoadingRoute ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.startButtonText}>Start Tour →</Text>
          )}
        </TouchableOpacity>

        {!userLocation && (
          <Text style={styles.locationHint}>Getting your location...</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 36,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#f1f5f9',
    letterSpacing: -1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  locationDot: {
    fontSize: 14,
  },
  cityName: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },
  section: {
    marginBottom: 28,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  voiceLoading: {
    paddingVertical: 20,
  },
  startButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  startButtonDisabled: {
    backgroundColor: '#1e3a5f',
    opacity: 0.6,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  locationHint: {
    textAlign: 'center',
    color: '#475569',
    fontSize: 13,
    marginTop: 8,
  },
});
