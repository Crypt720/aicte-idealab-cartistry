import { apiRequest, simulateLatency } from './apiClient';
import { FALLBACK_CUSTOMIZER_OPTIONS } from '../data/customizerOptions';

export async function getCustomizerOptions() {
  try {
    const data = await apiRequest('/customizer/options');
    if (data?.fabrics?.length) return data;
  } catch {
    // Graceful fallback if Express API is offline
  }
  await simulateLatency(120);
  return FALLBACK_CUSTOMIZER_OPTIONS;
}
