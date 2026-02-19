/**
 * YouTube Data API v3 fetcher.
 * Requires YOUTUBE_API_KEY in environment.
 */

import type { RawVideoData } from '../services/syncService.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3';

interface YouTubeSearchItem {
    id: { videoId: string };
    snippet: {
        title: string;
        description: string;
        thumbnails: { high?: { url: string }; default?: { url: string } };
        publishedAt: string;
        channelId: string;
        channelTitle: string;
    };
}

interface YouTubeVideoDetail {
    id: string;
    contentDetails: { duration: string };
    statistics: { viewCount?: string };
}

/** Convert ISO 8601 duration (PT1H2M3S) to seconds */
function parseDuration(iso: string): number {
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');
    return hours * 3600 + minutes * 60 + seconds;
}

export async function fetchVideos(query: string, limit = 20, cursor?: string): Promise<RawVideoData[]> {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
        console.warn('[YouTube] No API key — returning empty results');
        return [];
    }

    try {
        const pageLimit = Math.min(limit, 50);
        // Step 1: Search
        let searchUrl = `${API_BASE}/search?part=snippet&type=video&q=${encodeURIComponent(query)}&maxResults=${pageLimit}&key=${apiKey}`;
        if (cursor) {
            searchUrl += `&pageToken=${cursor}`;
        }

        const searchRes = await fetch(searchUrl);
        if (!searchRes.ok) {
            const errData = await searchRes.json().catch(() => ({}));
            console.error(`[YouTube] Search failed (${searchRes.status}):`, JSON.stringify(errData, null, 2));
            throw new Error(`YouTube search failed: ${searchRes.status}`);
        }
        const searchData = await searchRes.json();
        const items: YouTubeSearchItem[] = searchData.items || [];
        const nextPageToken = searchData.nextPageToken;

        if (items.length === 0) return [];

        // Step 2: Get video details (duration, view count)
        const videoIds = items.map((i) => i.id.videoId).join(',');
        const detailUrl = `${API_BASE}/videos?part=contentDetails,statistics&id=${videoIds}&key=${apiKey}`;
        const detailRes = await fetch(detailUrl);
        const detailData = await detailRes.json();
        const details: YouTubeVideoDetail[] = detailData.items || [];
        const detailMap = new Map(details.map((d) => [d.id, d]));

        const results: RawVideoData[] = items.map((item) => {
            const detail = detailMap.get(item.id.videoId);
            return {
                id: item.id.videoId,
                title: item.snippet.title,
                description: item.snippet.description,
                thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url || null,
                videoUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
                platform: 'YOUTUBE' as const,
                duration: detail ? parseDuration(detail.contentDetails.duration) : null,
                viewCount: detail?.statistics.viewCount ? parseInt(detail.statistics.viewCount) : null,
                publishedAt: item.snippet.publishedAt,
                channelName: item.snippet.channelTitle,
                channelId: item.snippet.channelId,
            };
        });

        // ── Recursion for pagination ──
        if (nextPageToken && results.length < limit) {
            const remaining = limit - results.length;
            const nextResults = await fetchVideos(query, remaining, nextPageToken);
            return [...results, ...nextResults];
        }

        return results;
    } catch (error) {
        console.error('[YouTube] Fetch error:', error);
        return [];
    }
}
