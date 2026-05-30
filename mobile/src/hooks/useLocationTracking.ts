import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import type { LatLng } from '../types';

export function useLocationTracking(isActive: boolean) {
  const [location, setLocation] = useState<LatLng | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasPermission(status === 'granted');
      if (status !== 'granted') {
        setError('Location permission denied. Please enable location in Settings.');
        return;
      }

      // Get immediate location
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation({ lat: current.coords.latitude, lng: current.coords.longitude });
    })();
  }, []);

  useEffect(() => {
    if (!isActive || !hasPermission) return;

    let mounted = true;

    (async () => {
      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (loc) => {
          if (mounted) {
            setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
          }
        }
      );
    })();

    return () => {
      mounted = false;
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
    };
  }, [isActive, hasPermission]);

  return { location, error, hasPermission };
}
