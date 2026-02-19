import { prisma, Platform, Prisma } from '@nichestream/db';
import { scoreRelevance, isRelevant } from './relevanceFilter.js';
import { VideoExtractor } from './extractStreamUrl.js';

// ── Types ────────────────────────────────────────────────

export interface RawVideoData {
    id: string;
    title: string;
    description: string | null;
    thumbnailUrl: string | null;
    videoUrl: string;
    cleanStreamUrl?: string | null;
    platform: Platform;
    duration?: number | null;
    viewCount?: number | null;
    publishedAt: string | Date;
    channelName?: string | null;
    channelId?: string | null;
    rawMetadata?: Record<string, unknown> | null;
}

// ── Sync Service ─────────────────────────────────────────

export class VideoSyncService {
    /**
     * Validates, filters, and upserts raw video data into the database.
     * Returns the count of successfully synced videos.
     */
    static async syncNicheVideos(
        nicheId: string,
        rawList: RawVideoData[],
        relevanceThreshold = 0.08 // Lowered for dev; use 0.8 in production
    ): Promise<{ synced: number; skipped: number }> {
        const niche = await prisma.niche.findUnique({ where: { id: nicheId } });
        if (!niche) throw new Error(`Niche not found: ${nicheId}`);

        let synced = 0;
        let skipped = 0;

        // Process in batches
        const BATCH_SIZE = 5; // Reduced for headless extraction overhead
        for (let i = 0; i < rawList.length; i += BATCH_SIZE) {
            const batch = rawList.slice(i, i + BATCH_SIZE);

            const results = await Promise.allSettled(
                batch.map(async (video) => {
                    // ── Relevance check ──
                    if (!isRelevant(video.title, video.description, niche.keywords, relevanceThreshold)) {
                        skipped++;
                        return null;
                    }

                    const relevance = scoreRelevance(video.title, video.description, niche.keywords);

                    // ── Upsert channel ──
                    let channelId: string | undefined;
                    if (video.channelId && video.channelName) {
                        const channel = await prisma.channel.upsert({
                            where: {
                                platform_platformChannelId: {
                                    platform: video.platform,
                                    platformChannelId: video.channelId,
                                },
                            },
                            update: { name: video.channelName },
                            create: {
                                name: video.channelName,
                                platformChannelId: video.channelId,
                                platform: video.platform,
                                nicheId: niche.id,
                            },
                        });
                        channelId = channel.id;
                    }

                    // ── Upsert video metadata first ──
                    const saved = await prisma.video.upsert({
                        where: {
                            platform_externalId: {
                                platform: video.platform,
                                externalId: video.id,
                            },
                        },
                        update: {
                            title: video.title,
                            description: video.description,
                            thumbnailUrl: video.thumbnailUrl,
                            videoUrl: video.videoUrl,
                            duration: video.duration,
                            viewCount: video.viewCount,
                            relevanceScore: relevance,
                            rawMetadata: (video.rawMetadata as Prisma.InputJsonValue) ?? undefined,
                        },
                        create: {
                            externalId: video.id,
                            platform: video.platform,
                            title: video.title,
                            description: video.description,
                            thumbnailUrl: video.thumbnailUrl,
                            videoUrl: video.videoUrl,
                            duration: video.duration,
                            viewCount: video.viewCount,
                            publishedAt: new Date(video.publishedAt),
                            relevanceScore: relevance,
                            nicheId: niche.id,
                            channelId,
                            rawMetadata: (video.rawMetadata as Prisma.InputJsonValue) ?? undefined,
                        },
                    });

                    // ── Lazy Extraction ──
                    // Hydrate cleanStreamUrl if missing for specific platforms
                    if (!saved.cleanStreamUrl && (saved.platform === Platform.RUMBLE || saved.platform === Platform.BITCHUTE)) {
                        const cleanUrl = await VideoExtractor.getCleanSource(saved.videoUrl, saved.platform);
                        if (cleanUrl) {
                            await prisma.video.update({
                                where: { id: saved.id },
                                data: { cleanStreamUrl: cleanUrl },
                            });
                        }
                    }

                    return saved;
                })
            );

            for (const result of results) {
                if (result.status === 'fulfilled' && result.value !== null) {
                    synced++;
                }
            }
        }

        return { synced, skipped };
    }
}
