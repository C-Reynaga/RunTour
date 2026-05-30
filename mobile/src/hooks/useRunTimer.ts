import { useState, useEffect, useRef } from 'react';
import { haversineDistance } from '../utils/distance';
import type { LatLng, RunStats } from '../types';

export function useRunTimer(
  isRunning: boolean,
  startedAt: number | null,
  positionHistory: LatLng[]
) {
  const [stats, setStats] = useState<RunStats>({
    distanceCoveredMeters: 0,
    elapsedSeconds: 0,
    currentPaceMinPerKm: 0,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isRunning || !startedAt) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);

      let distanceCoveredMeters = 0;
      for (let i = 1; i < positionHistory.length; i++) {
        distanceCoveredMeters += haversineDistance(
          positionHistory[i - 1],
          positionHistory[i]
        );
      }

      const elapsedMinutes = elapsedSeconds / 60;
      const distanceKm = distanceCoveredMeters / 1000;
      const currentPaceMinPerKm =
        distanceKm > 0.05 ? elapsedMinutes / distanceKm : 0;

      setStats({ distanceCoveredMeters, elapsedSeconds, currentPaceMinPerKm });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, startedAt, positionHistory]);

  return stats;
}
