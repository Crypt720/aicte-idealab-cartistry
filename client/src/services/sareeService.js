import { apiRequest, simulateLatency } from './apiClient';
import { FALLBACK_SAREES } from '../data/mockSarees';

function filterFallback(params = {}) {
  let result = [...FALLBACK_SAREES];
  const { fabric, occasion, region, colour, collection, search, sort, featured } = params;

  if (featured) result = result.filter((s) => s.featured);
  if (fabric && fabric !== 'All') result = result.filter((s) => s.fabric === fabric);
  if (occasion && occasion !== 'All') result = result.filter((s) => s.occasion === occasion);
  if (region && region !== 'All') result = result.filter((s) => s.region === region);
  if (colour && colour !== 'All') result = result.filter((s) => s.colour === colour);
  if (collection && collection !== 'All') {
    result = result.filter((s) => s.designerCollection === collection);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.fabric.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.designerCollection.toLowerCase().includes(q)
    );
  }

  if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
  else if (sort === 'craft-hours') result.sort((a, b) => (b.weaveHours || 0) - (a.weaveHours || 0));
  else result.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

  return result;
}

export async function getSarees(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'All') {
      qs.set(key, String(val));
    }
  });
  const query = qs.toString();

  try {
    const data = await apiRequest(`/sarees${query ? `?${query}` : ''}`);
    if (Array.isArray(data?.items)) return data;
  } catch {
    // Graceful fallback when Express server isn't started yet
  }

  await simulateLatency();
  const items = filterFallback(params);
  return { items, total: items.length, source: 'local-fallback' };
}

export async function getSareeBySlug(slug) {
  try {
    return await apiRequest(`/sarees/${encodeURIComponent(slug)}`);
  } catch {
    await simulateLatency();
    return FALLBACK_SAREES.find((s) => s.slug === slug) || null;
  }
}

export async function getSareeFilterMeta() {
  try {
    return await apiRequest('/sarees/meta/filters');
  } catch {
    const unique = (key) => [...new Set(FALLBACK_SAREES.map((s) => s[key]).filter(Boolean))];
    return {
      fabrics: unique('fabric'),
      occasions: unique('occasion'),
      regions: unique('region'),
      colours: unique('colour'),
      collections: unique('designerCollection'),
    };
  }
}
