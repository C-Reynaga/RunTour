import { useRef, useEffect, useCallback } from 'react';
import { fetchNarration } from '../api/narrationApi';
import { synthesizeVoice } from '../api/voiceApi';
import type { POI, VoiceOption } from '../types';

interface CacheEntry {
  text: string;
  directionCue: string;
  audioBase64: string;
}

export function useNarrationPrefetch(
  pois: POI[],
  voice: VoiceOption | null,
  triggeredCount: number
) {
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());
  const fetchingRef = useRef<Set<string>>(new Set());

  const prefetchPoi = useCallback(
    async (poi: POI) => {
      if (!voice) return;
      if (cacheRef.current.has(poi.id)) return;
      if (fetchingRef.current.has(poi.id)) return;

      fetchingRef.current.add(poi.id);

      try {
        const narration = await fetchNarration({
          poiId: poi.id,
          poiName: poi.name,
          location: poi.location,
          voicePersona: voice.persona,
        });

        const fullText = `${narration.directionCue} ${narration.text}`;
        const audio = await synthesizeVoice({ text: fullText, voiceId: voice.id });

        cacheRef.current.set(poi.id, {
          text: narration.text,
          directionCue: narration.directionCue,
          audioBase64: audio.audioBase64,
        });
      } catch (e) {
        console.error(`Failed to prefetch narration for ${poi.name}:`, e);
      } finally {
        fetchingRef.current.delete(poi.id);
      }
    },
    [voice]
  );

  useEffect(() => {
    if (!voice || pois.length === 0) return;

    // Always keep the next 4 POIs from current triggered position pre-fetched
    const toPrefetch = pois.slice(triggeredCount, triggeredCount + 4);
    toPrefetch.forEach(prefetchPoi);
  }, [pois, voice, triggeredCount, prefetchPoi]);

  const getCachedAudio = useCallback(
    (poiId: string): CacheEntry | undefined => {
      return cacheRef.current.get(poiId);
    },
    []
  );

  const isCached = useCallback((poiId: string) => cacheRef.current.has(poiId), []);

  return { getCachedAudio, isCached };
}
