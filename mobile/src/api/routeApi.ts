import { apiClient } from './client';
import type { RouteRequest, RouteResponse } from '../types';

export async function fetchRoute(params: RouteRequest): Promise<RouteResponse> {
  const { data } = await apiClient.post<RouteResponse>('/api/route', params);
  return data;
}
