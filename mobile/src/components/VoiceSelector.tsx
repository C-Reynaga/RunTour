import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { synthesizeVoice } from '../api/voiceApi';
import { useAudioQueue } from '../hooks/useAudioQueue';
import type { VoiceOption } from '../types';

interface Props {
  voices: VoiceOption[];
  selected: VoiceOption | null;
  onSelect: (v: VoiceOption) => void;
}

const VOICE_ICONS: Record<string, string> = {
  'adventure-guide': '🌍',
  'sports-hype': '🏃',
  'local-historian': '📜',
  'comedy-tour': '😄',
};

export function VoiceSelector({ voices, selected, onSelect }: Props) {
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const { enqueue } = useAudioQueue();

  async function handlePreview(voice: VoiceOption) {
    if (previewingId === voice.id) return;
    setPreviewingId(voice.id);
    try {
      const result = await synthesizeVoice({
        text: voice.previewText,
        voiceId: voice.id,
      });
      enqueue({
        poiId: `preview_${voice.id}`,
        audioBase64: result.audioBase64,
        poiName: voice.name,
      });
    } catch (e) {
      console.error('Preview failed:', e);
    } finally {
      setPreviewingId(null);
    }
  }

  return (
    <ScrollView
      style={styles.scroll}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      {voices.map((voice) => {
        const isSelected = selected?.id === voice.id;
        const isPreviewing = previewingId === voice.id;
        const icon = VOICE_ICONS[voice.persona] ?? '🎙';

        return (
          <TouchableOpacity
            key={voice.id}
            style={[styles.row, isSelected && styles.rowSelected]}
            onPress={() => onSelect(voice)}
            activeOpacity={0.7}
          >
            <Text style={styles.icon}>{icon}</Text>
            <Text style={[styles.name, isSelected && styles.nameSelected]}>
              {voice.name}
            </Text>
            <TouchableOpacity
              style={styles.previewBtn}
              onPress={() => handlePreview(voice)}
              disabled={isPreviewing}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              {isPreviewing ? (
                <ActivityIndicator size="small" color="#3b82f6" />
              ) : (
                <Text style={styles.previewIcon}>▶</Text>
              )}
            </TouchableOpacity>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: 220,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: '#334155',
  },
  rowSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#1d3050',
  },
  icon: {
    fontSize: 20,
    marginRight: 12,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
  },
  nameSelected: {
    color: '#ffffff',
  },
  previewBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIcon: {
    fontSize: 16,
    color: '#3b82f6',
  },
});
