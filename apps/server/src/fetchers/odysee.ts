/**
 * Odysee / LBRY API fetcher.
 * Uses the public Odysee API — no key required.
 */

import type { RawVideoData } from '../services/syncService.js';

const API_BASE = 'https://odysee.com/$/api/v1';

interface OdyseeClaimResult {
    claim_id: string;
    name: string;
    value: {
        title?: string;
        description?: string;
        thumbnail?: { url: string };
        video?: { duration?: number };
        release_time?: number;
    };
    signing_channel?: {
        claim_id: string;
        name: string;
    };
    canonical_url?: string;
}

export async function fetchVideos(query: string, limit = 20, page = 1): Promise<RawVideoData[]> {
    try {
        // Use the lighthouse search API
        const pageLimit = Math.min(limit, 20); // Lighthouse seems to default to 20
        const searchUrl = `https://lighthouse.odysee.tv/search?s=${encodeURIComponent(query)}&size=${pageLimit}&from=${(page - 1) * pageLimit}&mediaType=video`;
        const searchRes = await fetch(searchUrl);
        if (!searchRes.ok) throw new Error(`Odysee search failed: ${searchRes.status}`);

        const results: Array<{ claimId: string; name: string; channel?: string; title?: string; description?: string; thumbnail_url?: string; duration?: number; release_time?: number }> = await searchRes.json();

        const videoResults: RawVideoData[] = results.map((item) => ({
            id: item.claimId,
            title: item.title || item.name || 'Untitled',
            description: item.description || null,
            thumbnailUrl: item.thumbnail_url || null,
            videoUrl: `https://odysee.com/${item.name}:${item.claimId.slice(0, 1)}`,
            platform: 'ODYSEE' as const,
            duration: item.duration || null,
            publishedAt: item.release_time
                ? new Date(item.release_time * 1000).toISOString()
                : new Date().toISOString(),
            channelName: item.channel || null,
            channelId: null,
        }));

        // ── Recursion for pagination ──
        if (videoResults.length > 0 && videoResults.length < limit) {
            const nextResults = await fetchVideos(query, limit - videoResults.length, page + 1);
            return [...videoResults, ...nextResults];
        }

        return videoResults;
    } catch (error) {
        console.error('[Odysee] Fetch error:', error);
        return [];
    }
}
