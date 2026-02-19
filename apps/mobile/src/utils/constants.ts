/**
 * Platform brand colors and display names.
 */

export const PLATFORM_CONFIG = {
    YOUTUBE: {
        name: 'YouTube',
        color: '#FF0000',
        bgColor: 'rgba(255, 0, 0, 0.15)',
        icon: '▶',
    },
    ODYSEE: {
        name: 'Odysee',
        color: '#E04070',
        bgColor: 'rgba(224, 64, 112, 0.15)',
        icon: '◎',
    },
    BITCHUTE: {
        name: 'BitChute',
        color: '#E8912D',
        bgColor: 'rgba(232, 145, 45, 0.15)',
        icon: '⬡',
    },
    RUMBLE: {
        name: 'Rumble',
        color: '#85C742',
        bgColor: 'rgba(133, 199, 66, 0.15)',
        icon: '⚡',
    },
    VIMEO: {
        name: 'Vimeo',
        color: '#1AB7EA',
        bgColor: 'rgba(26, 183, 234, 0.15)',
        icon: '◉',
    },
    DAILYMOTION: {
        name: 'Dailymotion',
        color: '#0066DC',
        bgColor: 'rgba(0, 102, 220, 0.15)',
        icon: '◆',
    },
} as const;

export type PlatformKey = keyof typeof PLATFORM_CONFIG;

/** Format seconds to mm:ss or hh:mm:ss */
export function formatDuration(seconds: number | null | undefined): string {
    if (!seconds) return '';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
        return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Format view count (e.g., 1200 → "1.2K") */
export function formatViews(count: number | null | undefined): string {
    if (!count) return '';
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M views`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K views`;
    return `${count} views`;
}

/** Format relative time (e.g., "3 days ago") */
export function formatRelativeTime(date: string | Date): string {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
    return `${Math.floor(diffDays / 365)}y ago`;
}
