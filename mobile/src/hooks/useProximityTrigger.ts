import { useEffect, useRef } from 'react';
import { haversineDistance } from '../utils/distance';
import type { LatLng, POI } from '../types';

const TRIGGER_RADIUS_METERS = 60;

export function useProximityTrigger(
  userLocation: LatLng | null,
  pois: POI[],
  triggeredIds: Set<string>,
  onTrigger: (poi: POI) => void
) {
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;

  useEffect(() => {
    if (!userLocation) return;

    for (const poi of pois) {
      if (triggeredIds.has(poi.id)) continue;
      const dist = haversineDistance(userLocation, poi.location);
      if (dist <= TRIGGER_RADIUS_METERS) {
        onTriggerRef.current(poi);
      }
    }
  }, [userLocation, pois, triggeredIds]);
}
