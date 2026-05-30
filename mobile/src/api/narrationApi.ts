import { apiClient } from './client';
import type { NarrationRequest, NarrationResponse } from '../types';

export async function fetchNarration(params: NarrationRequest): Promise<NarrationResponse> {
  const { data } = await apiClient.post<NarrationResponse>('/api/narration', params);
  return data;
}
