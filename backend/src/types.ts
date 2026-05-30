export interface LatLng {
  lat: number;
  lng: number;
}

export type RunDuration = 20 | 45 | 90;

export interface POI {
  id: string;
  name: string;
  location: LatLng;
  types: string[];
  distanceAlongRoute: number;
}

export interface RunRoute {
  id: string;
  totalDistanceMeters: number;
  estimatedDurationMinutes: number;
  polyline: string;
  waypoints: LatLng[];
  pois: POI[];
}
