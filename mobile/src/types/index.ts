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
  narrationText?: string;
  audioBase64?: string;
}

export interface RunRoute {
  id: string;
  totalDistanceMeters: number;
  estimatedDurationMinutes: number;
  polyline: string;
  waypoints: LatLng[];
  pois: POI[];
}

export interface VoiceOption {
  id: string;
  name: string;
  persona: string;
  previewText: string;
}

// API shapes
export interface RouteRequest {
  location: LatLng;
  durationMinutes: RunDuration;
}

export interface RouteResponse {
  route: RunRoute;
}

export interface NarrationRequest {
  poiId: string;
  poiName: string;
  location: LatLng;
  voicePersona: string;
}

export interface NarrationResponse {
  poiId: string;
  text: string;
  directionCue: string;
}

export interface SynthesizeRequest {
  text: string;
  voiceId: string;
}

export interface SynthesizeResponse {
  audioBase64: string;
  durationSeconds: number;
}

export interface VoicesResponse {
  voices: VoiceOption[];
}

// Run session state (client-side)
export interface RunStats {
  distanceCoveredMeters: number;
  elapsedSeconds: number;
  currentPaceMinPerKm: number;
}

export interface RunSummary {
  route: RunRoute;
  stats: RunStats;
  visitedPois: POI[];
  startedAt: number;
  endedAt: number;
  voice: VoiceOption;
}
