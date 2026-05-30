import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock external services before importing routePlanner
vi.mock('../src/services/googleMaps', () => ({
  getDirectionsLoop: vi.fn(),
  getNearbyPOIs: vi.fn(),
}));

import { planLoopRoute } from '../src/algorithms/routePlanner';
import { getDirectionsLoop, getNearbyPOIs } from '../src/services/googleMaps';

// Minimal encoded polyline for London area (a small square)
const MOCK_POLYLINE = 'mfmyHpqYgAkAhAmA'; // small loop near London

const LONDON: { lat: number; lng: number } = { lat: 51.5074, lng: -0.1278 };

function mockDirections(distanceMeters: number) {
  (getDirectionsLoop as ReturnType<typeof vi.fn>).mockResolvedValue({
    polyline: MOCK_POLYLINE,
    totalDistanceMeters: distanceMeters,
  });
}

function mockPOIs(count: number) {
  const pois = Array.from({ length: count }, (_, i) => ({
    id: `place_${i}`,
    name: `Landmark ${i}`,
    location: { lat: LONDON.lat + i * 0.001, lng: LONDON.lng + i * 0.001 },
    types: ['tourist_attraction'],
    rating: 4.2,
  }));
  (getNearbyPOIs as ReturnType<typeof vi.fn>).mockResolvedValue(pois);
}

describe('planLoopRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns a route with id, polyline, and pois for 20-min run', async () => {
    mockDirections(3333);
    mockPOIs(5);

    const route = await planLoopRoute(LONDON, 20);

    expect(route.id).toBeTruthy();
    expect(route.polyline).toBeTruthy();
    expect(route.totalDistanceMeters).toBe(3333);
    expect(route.estimatedDurationMinutes).toBe(20);
    expect(Array.isArray(route.pois)).toBe(true);
    expect(route.waypoints).toHaveLength(4);
  });

  it('returns a route for 45-min run with correct duration', async () => {
    mockDirections(7500);
    mockPOIs(10);

    const route = await planLoopRoute(LONDON, 45);

    expect(route.estimatedDurationMinutes).toBe(45);
    expect(route.totalDistanceMeters).toBe(7500);
  });

  it('retries and adjusts spoke length when distance is off by >20%', async () => {
    // First call: too short (50% of target)
    (getDirectionsLoop as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce({ polyline: MOCK_POLYLINE, totalDistanceMeters: 1600 })
      .mockResolvedValue({ polyline: MOCK_POLYLINE, totalDistanceMeters: 3333 });
    mockPOIs(3);

    const route = await planLoopRoute(LONDON, 20);

    expect(getDirectionsLoop).toHaveBeenCalledTimes(2);
    expect(route.totalDistanceMeters).toBe(3333);
  });

  it('orders POIs by distanceAlongRoute ascending', async () => {
    mockDirections(3333);
    // Mock POIs with varied locations
    (getNearbyPOIs as ReturnType<typeof vi.fn>).mockResolvedValue([
      {
        id: 'poi_far',
        name: 'Far Landmark',
        location: { lat: 51.508, lng: -0.127 },
        types: ['tourist_attraction'],
        rating: 4.0,
      },
      {
        id: 'poi_near',
        name: 'Near Landmark',
        location: { lat: 51.5075, lng: -0.1278 },
        types: ['museum'],
        rating: 4.5,
      },
    ]);

    const route = await planLoopRoute(LONDON, 20);

    for (let i = 1; i < route.pois.length; i++) {
      expect(route.pois[i].distanceAlongRoute).toBeGreaterThanOrEqual(
        route.pois[i - 1].distanceAlongRoute
      );
    }
  });
});
