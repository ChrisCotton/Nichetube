import { type PlatformKey } from './constants';

export interface VideoCardData {
    id: string;
    title: string;
    thumbnailUrl: string | null;
    videoUrl: string;
    cleanStreamUrl: string | null;
    platform: PlatformKey;
    duration: number | null;
    publishedAt: string;
    channel?: { name: string; avatarUrl: string | null } | null;
}

export const MOCK_VIDEOS: VideoCardData[] = [
    {
        id: '1',
        title: 'How to Frame a House from Start to Finish',
        thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        cleanStreamUrl: null,
        platform: 'YOUTUBE',
        duration: 1820,
        publishedAt: '2025-11-15T00:00:00Z',
        channel: { name: 'Essential Craftsman', avatarUrl: null },
    },
    {
        id: '2',
        title: 'Commercial Concrete Pour — Time Lapse',
        thumbnailUrl: null,
        videoUrl: 'https://vimeo.com/123456789',
        cleanStreamUrl: null,
        platform: 'VIMEO',
        duration: 420,
        publishedAt: '2025-12-01T00:00:00Z',
        channel: { name: 'BuildCraft Films', avatarUrl: null },
    },
    {
        id: '3',
        title: 'MASSIVE Excavator Moving Earth — Heavy Equipment',
        thumbnailUrl: null,
        videoUrl: 'https://rumble.com/v-demo.html',
        cleanStreamUrl: 'https://sp.rmbl.ws/demo.mp4',
        platform: 'RUMBLE',
        duration: 900,
        publishedAt: '2025-10-20T00:00:00Z',
        channel: { name: 'Heavy Iron Channel', avatarUrl: null },
    },
    {
        id: '4',
        title: 'Off-Grid Cabin Build — Episode 1: Foundation',
        thumbnailUrl: null,
        videoUrl: 'https://odysee.com/@builder:a/cabin-ep1',
        cleanStreamUrl: null,
        platform: 'ODYSEE',
        duration: 2400,
        publishedAt: '2025-09-10T00:00:00Z',
        channel: { name: 'Wild Builds', avatarUrl: null },
    },
    {
        id: '5',
        title: 'Crane Operations — Safety and Best Practices',
        thumbnailUrl: null,
        videoUrl: 'https://www.dailymotion.com/video/x-demo',
        cleanStreamUrl: null,
        platform: 'DAILYMOTION',
        duration: 1100,
        publishedAt: '2026-01-05T00:00:00Z',
        channel: { name: 'SafetyFirst Media', avatarUrl: null },
    },
];
