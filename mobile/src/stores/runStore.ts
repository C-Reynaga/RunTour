import { create } from 'zustand';
import type { LatLng, RunDuration, RunRoute, RunStats, RunSummary, VoiceOption } from '../types';

interface RunState {
  // Setup
  selectedDuration: RunDuration;
  selectedVoice: VoiceOption | null;

  // Route
  route: RunRoute | null;
  isLoadingRoute: boolean;
  routeError: string | null;

  // Active run
  isRunning: boolean;
  startedAt: number | null;
  currentPosition: LatLng | null;
  triggeredPoiIds: Set<string>;
  stats: RunStats;

  // Summary
  summary: RunSummary | null;

  // Actions
  setDuration: (d: RunDuration) => void;
  setVoice: (v: VoiceOption) => void;
  setRoute: (route: RunRoute) => void;
  setLoadingRoute: (loading: boolean) => void;
  setRouteError: (error: string | null) => void;
  startRun: () => void;
  updatePosition: (pos: LatLng) => void;
  updateStats: (stats: RunStats) => void;
  markPoiTriggered: (poiId: string) => void;
  endRun: () => void;
  resetRun: () => void;
}

export const useRunStore = create<RunState>((set, get) => ({
  selectedDuration: 20,
  selectedVoice: null,
  route: null,
  isLoadingRoute: false,
  routeError: null,
  isRunning: false,
  startedAt: null,
  currentPosition: null,
  triggeredPoiIds: new Set(),
  stats: { distanceCoveredMeters: 0, elapsedSeconds: 0, currentPaceMinPerKm: 0 },
  summary: null,

  setDuration: (d) => set({ selectedDuration: d }),
  setVoice: (v) => set({ selectedVoice: v }),
  setRoute: (route) => set({ route, routeError: null }),
  setLoadingRoute: (loading) => set({ isLoadingRoute: loading }),
  setRouteError: (error) => set({ routeError: error, isLoadingRoute: false }),

  startRun: () =>
    set({
      isRunning: true,
      startedAt: Date.now(),
      triggeredPoiIds: new Set(),
      stats: { distanceCoveredMeters: 0, elapsedSeconds: 0, currentPaceMinPerKm: 0 },
      summary: null,
    }),

  updatePosition: (pos) => set({ currentPosition: pos }),

  updateStats: (stats) => set({ stats }),

  markPoiTriggered: (poiId) => {
    const current = new Set(get().triggeredPoiIds);
    current.add(poiId);
    set({ triggeredPoiIds: current });
  },

  endRun: () => {
    const { route, stats, triggeredPoiIds, startedAt, selectedVoice } = get();
    if (!route || !startedAt || !selectedVoice) return;

    const visitedPois = route.pois.filter((p) => triggeredPoiIds.has(p.id));
    const summary: RunSummary = {
      route,
      stats,
      visitedPois,
      startedAt,
      endedAt: Date.now(),
      voice: selectedVoice,
    };

    set({ isRunning: false, summary });
  },

  resetRun: () =>
    set({
      route: null,
      isRunning: false,
      startedAt: null,
      currentPosition: null,
      triggeredPoiIds: new Set(),
      stats: { distanceCoveredMeters: 0, elapsedSeconds: 0, currentPaceMinPerKm: 0 },
      summary: null,
      routeError: null,
    }),
}));
