import axios from 'axios';
import type { LatLng } from '../types';

const WIKI_API = 'https://en.wikipedia.org/api/rest_v1';
const WIKI_QUERY = 'https://en.wikipedia.org/w/api.php';

export async function fetchWikipediaFacts(
  poiName: string,
  location: LatLng
): Promise<string> {
  // Strategy 1: direct name lookup
  try {
    const response = await axios.get(
      `${WIKI_API}/page/summary/${encodeURIComponent(poiName)}`,
      { timeout: 5000 }
    );
    if (response.data?.extract && response.data.extract.length > 50) {
      return response.data.extract.slice(0, 800);
    }
  } catch {
    // fall through to geosearch
  }

  // Strategy 2: geosearch near the location
  try {
    const searchResponse = await axios.get(WIKI_QUERY, {
      params: {
        action: 'query',
        list: 'geosearch',
        gscoord: `${location.lat}|${location.lng}`,
        gsradius: 200,
        gslimit: 3,
        format: 'json',
        origin: '*',
      },
      timeout: 5000,
    });

    const pages: Array<{ pageid: number; title: string }> =
      searchResponse.data?.query?.geosearch ?? [];

    if (pages.length > 0) {
      const pageTitle = pages[0].title;
      const summaryResponse = await axios.get(
        `${WIKI_API}/page/summary/${encodeURIComponent(pageTitle)}`,
        { timeout: 5000 }
      );
      if (summaryResponse.data?.extract) {
        return summaryResponse.data.extract.slice(0, 800);
      }
    }
  } catch {
    // fall through to generic
  }

  return `${poiName} is a notable landmark in this area, known to locals and visitors alike.`;
}
