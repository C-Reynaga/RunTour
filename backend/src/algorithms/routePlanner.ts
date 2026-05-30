import { v4 as uuidv4 } from 'uuid';
import { getDirectionsLoop, getNearbyPOIs } from '../services/googleMaps';
import type { LatLng, POI, RunRoute, RunDuration } from '../types';

const PACE_M_PER_MIN = 166.67; // 10 km/h
const MAX_RETRIES = 3;
const DISTANCE_TOLERANCE = 0.20; // ±20%

// POI count targets per duration
const POI_TARGETS: Record<number, number> = {
  20: 10,
  45: 17,
  90: 28,
};

/** Move a point from origin by `distanceM` metres along `bearingDeg`. */
function destinationPoint(origin: LatLng, bearingDeg: number, distanceM: number): LatLng {
  const R = 6371000;
  const δ = distanceM / R;
  const θ = (bearingDeg * Math.PI) / 180;
  const φ1 = (origin.lat * Math.PI) / 180;
  const λ1 = (origin.lng * Math.PI) / 180;

  const φ2 = Math.asin(
    Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ)
  );
  const λ2 =
    λ1 +
    Math.atan2(
      Math.sin(θ) * Math.sin(δ) * Math.cos(φ1),
      Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2)
    );

  return {
    lat: (φ2 * 180) / Math.PI,
    lng: ((λ2 * 180) / Math.PI + 540) % 360 - 180,
  };
}

/** Decode a Google encoded polyline into LatLng array. */
function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let b: number;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({ lat: lat * 1e-5, lng: lng * 1e-5 });
  }
  return points;
}

/** Haversine distance in metres between two points. */
function haversineDistance(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const c =
    2 *
    Math.asin(
      Math.sqrt(
        sinDLat * sinDLat +
          Math.cos((a.lat * Math.PI) / 180) *
            Math.cos((b.lat * Math.PI) / 180) *
            sinDLng * sinDLng
      )
    );
  return R * c;
}

/** Sample ~N evenly-spaced points along a polyline, returning their LatLng. */
function samplePolylineAnchors(points: LatLng[], count: number): LatLng[] {
  if (points.length <= count) return points;
  const step = Math.floor(points.length / count);
  return Array.from({ length: count }, (_, i) => points[i * step]);
}

/** Compute cumulative distances along polyline, return [distanceAtIndex]. */
function cumulativeDistances(points: LatLng[]): number[] {
  const dists = [0];
  for (let i = 1; i < points.length; i++) {
    dists.push(dists[i - 1] + haversineDistance(points[i - 1], points[i]));
  }
  return dists;
}

/** Find index of nearest polyline point to a given POI location. */
function nearestPolylineIndex(poi: LatLng, polylinePoints: LatLng[]): number {
  let minDist = Infinity;
  let minIdx = 0;
  for (let i = 0; i < polylinePoints.length; i++) {
    const d = haversineDistance(poi, polylinePoints[i]);
    if (d < minDist) {
      minDist = d;
      minIdx = i;
    }
  }
  return minIdx;
}

export async function planLoopRoute(
  origin: LatLng,
  durationMinutes: RunDuration
): Promise<RunRoute> {
  const targetDistance = durationMinutes * PACE_M_PER_MIN;
  // Circumference of loop ≈ targetDistance, so radius = targetDistance / (2π)
  let spokeLength = (targetDistance / (2 * Math.PI)) * 0.85;

  let polyline = '';
  let totalDistanceMeters = 0;
  let waypoints: LatLng[] = [];

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    waypoints = [0, 90, 180, 270].map((bearing) =>
      destinationPoint(origin, bearing, spokeLength)
    );

    const result = await getDirectionsLoop(origin, waypoints);
    polyline = result.polyline;
    totalDistanceMeters = result.totalDistanceMeters;

    const ratio = totalDistanceMeters / targetDistance;
    if (ratio >= 1 - DISTANCE_TOLERANCE && ratio <= 1 + DISTANCE_TOLERANCE) {
      break;
    }

    // Adjust spoke length proportionally
    spokeLength *= targetDistance / totalDistanceMeters;
  }

  // Fetch POIs along the route
  const polylinePoints = decodePolyline(polyline);
  const cumDists = cumulativeDistances(polylinePoints);
  const poiTarget = POI_TARGETS[durationMinutes] ?? 10;
  const anchorCount = Math.min(8, Math.ceil(poiTarget / 2));
  const anchors = samplePolylineAnchors(polylinePoints, anchorCount);

  const allPOIs = new Map<string, {
    id: string;
    name: string;
    location: LatLng;
    types: string[];
    distanceAlongRoute: number;
  }>();

  await Promise.all(
    anchors.map(async (anchor) => {
      const pois = await getNearbyPOIs(anchor, 150);
      for (const poi of pois) {
        if (allPOIs.has(poi.id)) continue;
        const nearestIdx = nearestPolylineIndex(poi.location, polylinePoints);
        const distToRoute = haversineDistance(poi.location, polylinePoints[nearestIdx]);
        if (distToRoute > 200) continue; // skip POIs far from route
        allPOIs.set(poi.id, {
          ...poi,
          distanceAlongRoute: cumDists[nearestIdx],
        });
      }
    })
  );

  // Sort POIs by distance along route and cap at target count
  const orderedPOIs: POI[] = [...allPOIs.values()]
    .sort((a, b) => a.distanceAlongRoute - b.distanceAlongRoute)
    .slice(0, poiTarget);

  return {
    id: uuidv4(),
    totalDistanceMeters,
    estimatedDurationMinutes: durationMinutes,
    polyline,
    waypoints,
    pois: orderedPOIs,
  };
}
