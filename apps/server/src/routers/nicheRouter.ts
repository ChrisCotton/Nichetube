import { z } from 'zod';
import { router, publicProcedure } from '../trpc.js';

export const nicheRouter = router({
    // ── List all niches ────────────────────────────────────
    list: publicProcedure.query(async ({ ctx }) => {
        return ctx.prisma.niche.findMany({
            orderBy: { name: 'asc' },
            include: { _count: { select: { videos: true } } },
        });
    }),

    // ── Create a new niche ─────────────────────────────────
    create: publicProcedure
        .input(
            z.object({
                name: z.string().min(1).max(100),
                keywords: z.array(z.string()).min(1),
            })
        )
        .mutation(async ({ ctx, input }) => {
            return ctx.prisma.niche.create({
                data: {
                    name: input.name,
                    keywords: input.keywords,
                },
            });
        }),

    // ── Paginated niche feed (cursor-based) ────────────────
    getFeed: publicProcedure
        .input(
            z.object({
                nicheId: z.string(),
                limit: z.number().min(1).max(50).default(20),
                cursor: z.string().nullish(), // video ID cursor
                platform: z.enum(['YOUTUBE', 'ODYSEE', 'BITCHUTE', 'RUMBLE', 'VIMEO', 'DAILYMOTION']).optional(),
            })
        )
        .query(async ({ ctx, input }) => {
            const { nicheId, limit, cursor, platform } = input;

            const where: Record<string, unknown> = { nicheId };
            if (platform) where.platform = platform;

            const videos = await ctx.prisma.video.findMany({
                where,
                take: limit + 1, // Fetch one extra to determine if there's a next page
                cursor: cursor ? { id: cursor } : undefined,
                orderBy: { publishedAt: 'desc' },
                include: {
                    channel: { select: { name: true, avatarUrl: true } },
                },
            });

            let nextCursor: string | undefined;
            if (videos.length > limit) {
                const nextItem = videos.pop();
                nextCursor = nextItem?.id;
            }

            return {
                videos,
                nextCursor,
            };
        }),

    // ── Cross-platform search ──────────────────────────────
    search: publicProcedure
        .input(
            z.object({
                query: z.string().min(1).max(200),
                nicheId: z.string().optional(),
                limit: z.number().min(1).max(50).default(20),
                cursor: z.string().nullish(),
            })
        )
        .query(async ({ ctx, input }) => {
            const { query, nicheId, limit, cursor } = input;

            const where: Record<string, unknown> = {
                OR: [
                    { title: { contains: query, mode: 'insensitive' } },
                    { description: { contains: query, mode: 'insensitive' } },
                ],
            };
            if (nicheId) where.nicheId = nicheId;

            const videos = await ctx.prisma.video.findMany({
                where,
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
                orderBy: { publishedAt: 'desc' },
                include: {
                    channel: { select: { name: true, avatarUrl: true } },
                },
            });

            let nextCursor: string | undefined;
            if (videos.length > limit) {
                const nextItem = videos.pop();
                nextCursor = nextItem?.id;
            }

            return { videos, nextCursor };
        }),
});
