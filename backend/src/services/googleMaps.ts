import { Client, TravelMode, TravelRestriction, AddressType } from '@googlemaps/google-maps-services-js';
import { config } from '../config';
import type { LatLng } from '../types';

const client = new Client({});

const POI_TYPES = [
  'tourist_attraction',
  'museum',
  'church',
  'park',
  'art_gallery',
  'landmark',
  'historical_landmark',
  'natural_feature',
  'amusement_park',
  'stadium',
];

const CHAIN_KEYWORDS = [
  'starbucks', 'mcdonald', 'subway', 'walmart', 'target', 'cvs', 'walgreens',
  'burger king', 'kfc', 'pizza hut', 'domino', 'seven-eleven', '7-eleven',
];

export async function getDirectionsLoop(
  origin: LatLng,
  waypoints: LatLng[]
): Promise<{ polyline: string; totalDistanceMeters: number }> {
  const response = await client.directions({
    params: {
      origin: `${origin.lat},${origin.lng}`,
      destination: `${origin.lat},${origin.lng}`,
      waypoints: waypoints.map((wp) => `${wp.lat},${wp.lng}`),
      mode: TravelMode.walking,
      avoid: [TravelRestriction.highways],
      key: config.GOOGLE_MAPS_API_KEY,
    },
  });

  if (response.data.status !== 'OK' || !response.data.routes.length) {
    throw new Error(`Google Maps Directions error: ${response.data.status}`);
  }

  const route = response.data.routes[0];
  const totalDistanceMeters = route.legs.reduce(
    (sum, leg) => sum + (leg.distance?.value ?? 0),
    0
  );
  const polyline = route.overview_polyline.points;

  return { polyline, totalDistanceMeters };
}

export async function getNearbyPOIs(
  location: LatLng,
  radiusMeters: number
): Promise<Array<{
  id: string;
  name: string;
  location: LatLng;
  types: string[];
  rating: number;
}>> {
  const response = await client.placesNearby({
    params: {
      location: `${location.lat},${location.lng}`,
      radius: radiusMeters,
      type: 'tourist_attraction' as any,
      key: config.GOOGLE_MAPS_API_KEY,
    },
  });

  if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
    throw new Error(`Google Maps Places error: ${response.data.status}`);
  }

  return (response.data.results || [])
    .filter((place) => {
      const nameLower = (place.name ?? '').toLowerCase();
      const isChain = CHAIN_KEYWORDS.some((kw) => nameLower.includes(kw));
      const hasGoodRating = (place.rating ?? 0) >= 3.5;
      return !isChain && hasGoodRating && place.place_id && place.name && place.geometry?.location;
    })
    .map((place) => ({
      id: place.place_id!,
      name: place.name!,
      location: {
        lat: place.geometry!.location.lat as number,
        lng: place.geometry!.location.lng as number,
      },
      types: place.types ?? [],
      rating: place.rating ?? 0,
    }));
}

export async function reverseGeocode(location: LatLng): Promise<string> {
  const response = await client.reverseGeocode({
    params: {
      latlng: `${location.lat},${location.lng}`,
      key: config.GOOGLE_MAPS_API_KEY,
    },
  });

  if (!response.data.results.length) return 'Your City';

  const cityComponent = response.data.results[0].address_components.find(
    (c) => c.types.includes(AddressType.locality)
  );
  return cityComponent?.long_name ?? 'Your City';
}
