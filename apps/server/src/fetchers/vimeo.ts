/**
 * Vimeo API fetcher.
 * Requires VIMEO_ACCESS_TOKEN in environment.
 */

import type { RawVideoData } from '../services/syncService.js';

const API_BASE = 'https://api.vimeo.com';

interface VimeoVideo {
    uri: string; // e.g., "/videos/123456"
    name: string;
    description: string | null;
    duration: number;
    pictures: { sizes: Array<{ link: string; width: number }> };
    link: string;
    created_time: string;
    stats: { plays: number | null };
    user: { name: string; uri: string };
}

export async function fetchVideos(query: string, limit = 20, page = 1): Promise<RawVideoData[]> {
    const token = process.env.VIMEO_ACCESS_TOKEN;
    if (!token) {
        console.warn('[Vimeo] No access token — returning empty results');
        return [];
    }

    try {
        const pageLimit = Math.min(limit, 100);
        const url = `${API_BASE}/videos?query=${encodeURIComponent(query)}&per_page=${pageLimit}&page=${page}&sort=relevant&filter=playable`;

        const res = await fetch(url, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!res.ok) throw new Error(`Vimeo API error: ${res.status}`);
        const data = await res.json();
        const items: VimeoVideo[] = data.data || [];

        const results: RawVideoData[] = items.map((item) => {
            const videoId = item.uri.replace('/videos/', '');
            const bestThumb = item.pictures.sizes
                .sort((a, b) => b.width - a.width)[0]?.link || null;

            return {
                id: videoId,
                title: item.name,
                description: item.description,
                thumbnailUrl: bestThumb,
                videoUrl: item.link,
                platform: 'VIMEO' as const,
                duration: item.duration,
                viewCount: item.stats.plays,
                publishedAt: item.created_time,
                channelName: item.user.name,
                channelId: item.user.uri.replace('/users/', ''),
            };
        });

        // ── Recursion for pagination ──
        if (results.length > 0 && results.length < limit) {
            const nextResults = await fetchVideos(query, limit - results.length, page + 1);
            return [...results, ...nextResults];
        }

        return results;
    } catch (error) {
        console.error('[Vimeo] Fetch error:', error);
        return [];
    }
}
