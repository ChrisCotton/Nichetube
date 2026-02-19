/**
 * Dailymotion API fetcher.
 * Uses the public API — no key required for basic search.
 */

import type { RawVideoData } from '../services/syncService.js';

const API_BASE = 'https://api.dailymotion.com';

interface DailymotionVideo {
    id: string;
    title: string;
    description: string;
    thumbnail_720_url: string;
    url: string;
    duration: number;
    views_total: number;
    created_time: number;
    'owner.screenname': string;
    'owner.id': string;
}

export async function fetchVideos(query: string, limit = 20): Promise<RawVideoData[]> {
    try {
        const fields = 'id,title,description,thumbnail_720_url,url,duration,views_total,created_time,owner.screenname,owner.id';
        const url = `${API_BASE}/videos?search=${encodeURIComponent(query)}&limit=${limit}&fields=${fields}&sort=relevance`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Dailymotion API error: ${res.status}`);

        const data = await res.json();
        const items: DailymotionVideo[] = data.list || [];

        return items.map((item) => ({
            id: item.id,
            title: item.title,
            description: item.description || null,
            thumbnailUrl: item.thumbnail_720_url || null,
            videoUrl: item.url,
            platform: 'DAILYMOTION' as const,
            duration: item.duration,
            viewCount: item.views_total,
            publishedAt: new Date(item.created_time * 1000).toISOString(),
            channelName: item['owner.screenname'] || null,
            channelId: item['owner.id'] || null,
        }));
    } catch (error) {
        console.error('[Dailymotion] Fetch error:', error);
        return [];
    }
}
