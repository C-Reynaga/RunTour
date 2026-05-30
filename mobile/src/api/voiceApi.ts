import { apiClient } from './client';
import type { SynthesizeRequest, SynthesizeResponse, VoicesResponse } from '../types';

export async function fetchVoices(): Promise<VoicesResponse> {
  const { data } = await apiClient.get<VoicesResponse>('/api/voices');
  return data;
}

export async function synthesizeVoice(params: SynthesizeRequest): Promise<SynthesizeResponse> {
  const { data } = await apiClient.post<SynthesizeResponse>('/api/voice/synthesize', params);
  return data;
}
