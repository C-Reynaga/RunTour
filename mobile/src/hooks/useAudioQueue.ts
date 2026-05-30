import { useState, useRef, useCallback, useEffect } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

export interface AudioQueueEntry {
  poiId: string;
  audioBase64: string;
  poiName: string;
}

async function base64ToUri(base64: string, poiId: string): Promise<string> {
  const uri = `${FileSystem.cacheDirectory}audio_${poiId}.mp3`;
  await FileSystem.writeAsStringAsync(uri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return uri;
}

export function useAudioQueue() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPoiId, setCurrentPoiId] = useState<string | null>(null);
  const [currentPoiName, setCurrentPoiName] = useState<string | null>(null);

  const queue = useRef<AudioQueueEntry[]>([]);
  const soundRef = useRef<Audio.Sound | null>(null);
  const processingRef = useRef(false);

  const processQueue = useCallback(async () => {
    if (processingRef.current || queue.current.length === 0) {
      if (queue.current.length === 0) {
        setIsPlaying(false);
        setCurrentPoiId(null);
        setCurrentPoiName(null);
      }
      return;
    }

    processingRef.current = true;
    const entry = queue.current.shift()!;

    setIsPlaying(true);
    setCurrentPoiId(entry.poiId);
    setCurrentPoiName(entry.poiName);

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: false,
      });

      const uri = await base64ToUri(entry.audioBase64, entry.poiId);
      const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
      soundRef.current = sound;

      await new Promise<void>((resolve) => {
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            resolve();
          }
        });
      });

      await sound.unloadAsync();
      soundRef.current = null;
    } catch (e) {
      console.error('Audio playback error:', e);
      if (soundRef.current) {
        await soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    } finally {
      processingRef.current = false;
      processQueue();
    }
  }, []);

  const enqueue = useCallback(
    (entry: AudioQueueEntry) => {
      queue.current.push(entry);
      if (!processingRef.current) {
        processQueue();
      }
    },
    [processQueue]
  );

  const stopAll = useCallback(async () => {
    queue.current = [];
    if (soundRef.current) {
      await soundRef.current.stopAsync().catch(() => {});
      await soundRef.current.unloadAsync().catch(() => {});
      soundRef.current = null;
    }
    processingRef.current = false;
    setIsPlaying(false);
    setCurrentPoiId(null);
    setCurrentPoiName(null);
  }, []);

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  return { enqueue, stopAll, isPlaying, currentPoiId, currentPoiName };
}
