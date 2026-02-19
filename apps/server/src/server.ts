/**
 * NicheStream API Server
 *
 * Fastify + tRPC serving the aggregated video feed.
 * Start: `npm run dev` (uses tsx watch for hot reload)
 */

import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from '@trpc/server/adapters/fastify';
import { AppRouter, appRouter } from './routers/index.js';
import { createContext } from './trpc.js';
import { prisma } from '@nichestream/db';

const PORT = parseInt(process.env.PORT || '3002', 10);

async function main() {
  const server = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'development' ? 'info' : 'warn',
    },
  });

  // ── CORS ───────────────────────────────────────────────
  await server.register(cors, {
    origin: true, // Allow all origins in dev
  });

  // ── tRPC ───────────────────────────────────────────────
  await server.register(fastifyTRPCPlugin, {
    prefix: '/trpc',
    trpcOptions: {
      router: appRouter,
      createContext,
    } satisfies FastifyTRPCPluginOptions<AppRouter>['trpcOptions'],
  });

  // ── Logging Hook ──────────────────────────────────────
  server.addHook('onRequest', async (request) => {
    server.log.info(`[NicheTube] Incoming ${request.method} request to ${request.url}`);
  });

  // ── Root / Welcome ────────────────────────────────────
  server.get('/', async (request, reply) => {
    try {
      const {
        niche: selectedNicheName,
        page: pageStr = '1',
        limit: limitStr = '20'
      } = request.query as { niche?: string, page?: string, limit?: string };

      const page = Math.max(1, parseInt(pageStr, 10));
      const limit = Math.max(5, Math.min(100, parseInt(limitStr, 10)));
      const skip = (page - 1) * limit;

      // ── Sequential Data Fetching for better stability with Neon ──
      const videoCount = await prisma.video.count();
      const channelCount = await prisma.channel.count();
      const niches = await prisma.niche.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { videos: true } } },
      });
      const platformStats = await prisma.video.groupBy({
        by: ['platform'],
        _count: { _all: true },
      });

      // Find the selected niche object
      const activeNiche = selectedNicheName
        ? niches.find(n => n.name.toLowerCase() === selectedNicheName.toLowerCase())
        : niches[0];

      // Total videos in current selection for pagination
      const totalInNiche = activeNiche
        ? niches.find(n => n.id === activeNiche.id)?._count.videos || 0
        : videoCount;

      const totalPages = Math.ceil(totalInNiche / limit);

      // Fetch videos for the selected niche with pagination
      const latestVideos = await prisma.video.findMany({
        where: activeNiche ? { nicheId: activeNiche.id } : {},
        take: limit,
        skip: skip,
        orderBy: { publishedAt: 'desc' },
        include: { channel: true },
      });

      const platformList = platformStats
        .map((s) => `<div><span>${s.platform}</span>: ${s._count._all}</div>`)
        .join('');

      const nicheOptions = niches
        .map(n => `<option value="${n.name}" ${activeNiche?.id === n.id ? 'selected' : ''}>${n.name} (${n._count.videos})</option>`)
        .join('');

      // Limit options: 5, 10, 20, 50, 100
      const limitOptions = [5, 10, 20, 50, 100]
        .map(l => `<option value="${l}" ${limit === l ? 'selected' : ''}>${l} items</option>`)
        .join('');

      const videoList = latestVideos
        .map((v) => `
        <div class="video-item">
          <div class="video-thumb-container">
            ${v.thumbnailUrl ? `<img src="${v.thumbnailUrl}" class="video-thumb" alt="${v.title}">` : '<div class="video-thumb placeholder">🎬</div>'}
            <div class="video-platform-badge">${v.platform}</div>
          </div>
          <div class="video-content">
            <div class="video-title">${v.title}</div>
            <div class="video-meta">by ${v.channel?.name || 'Unknown'} • ${new Date(v.publishedAt).toLocaleDateString()}</div>
          </div>
          <a href="${v.videoUrl}" target="_blank" class="watch-link">Watch</a>
        </div>
      `)
        .join('');

      // Pagination helpers
      const baseUrl = `/?niche=${selectedNicheName || ''}&limit=${limit}`;
      const prevUrl = page > 1 ? `${baseUrl}&page=${page - 1}` : null;
      const nextUrl = page < totalPages ? `${baseUrl}&page=${page + 1}` : null;

      reply.type('text/html').send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>NicheStream API</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Inter', sans-serif; background: #0f0f13; color: #fff; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 40px 20px; box-sizing: border-box; }
          .container { padding: 3rem; border-radius: 24px; background: #1a1a24; box-shadow: 0 20px 50px rgba(0,0,0,0.6); max-width: 750px; width: 100%; border: 1px solid #2a2a3a; }
          h1 { color: #22c55e; margin: 0; font-size: 3rem; letter-spacing: -2px; font-weight: 800; text-align: center; }
          p.tagline { color: #94a3b8; text-align: center; margin: 0.5rem 0 2rem; font-size: 1.1rem; }
          
          .status-badge { display: flex; align-items: center; gap: 8px; margin: 0 auto 1.5rem; width: max-content; padding: 8px 16px; border-radius: 99px; background: rgba(34, 197, 94, 0.1); color: #22c55e; font-size: 0.85rem; font-weight: 700; text-transform: uppercase; border: 1px solid rgba(34, 197, 94, 0.2); }
          .pulse { width: 8px; height: 8px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 10px #22c55e; animation: pulse 2s infinite; }
          @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.2); } 100% { opacity: 1; transform: scale(1); } }
          
          .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 2rem 0; }
          .stat-card { background: #0f0f13; padding: 1.5rem; border-radius: 18px; border: 1px solid #2a2a3a; text-align: center; }
          .stat-value { color: #fff; font-size: 2rem; font-weight: 800; }
          .stat-label { color: #64748b; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-top: 4px; }

          .section-title { color: #94a3b8; font-size: 0.85rem; font-weight: 700; text-transform: uppercase; margin: 2.5rem 0 1rem; border-bottom: 1px solid #2a2a3a; padding-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
          .section-title span { background: #22c55e; color: #000; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; }
          
          .controls-row { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
          .niche-selector { flex: 1; }
          .limit-selector { width: 140px; }
          
          .niche-select, .limit-select { background: #0f0f13; color: #fff; border: 1px solid #2a2a3a; padding: 12px 20px; border-radius: 14px; font-size: 1rem; width: 100%; cursor: pointer; outline: none; transition: all 0.2s; appearance: none; background-repeat: no-repeat; background-position: right 16px center; background-size: 16px; }
          .niche-select { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); }
          .limit-select { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); padding-right: 40px; }
          .niche-select:focus, .limit-select:focus { border-color: #22c55e; box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.1); }

          .video-feed { background: #000; border-radius: 20px; border: 1px solid #2a2a3a; overflow: hidden; margin-bottom: 1.5rem; }
          .video-item { display: flex; align-items: center; padding: 16px; border-bottom: 1px solid #111; gap: 20px; }
          .video-item:last-child { border: none; }
          
          .video-thumb-container { position: relative; width: 140px; aspect-ratio: 16/9; border-radius: 12px; overflow: hidden; background: #111; border: 1px solid #222; flex-shrink: 0; }
          .video-thumb { width: 100%; height: 100%; object-fit: cover; }
          .video-thumb.placeholder { display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
          
          .video-platform-badge { position: absolute; bottom: 6px; right: 6px; font-size: 0.6rem; font-weight: 800; background: rgba(0,0,0,0.8); padding: 2px 6px; border-radius: 4px; color: #aaa; text-transform: uppercase; border: 1px solid #333; }
          
          .video-content { flex: 1; min-width: 0; }
          .video-title { color: #f8fafc; font-size: 1rem; font-weight: 600; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 4px; }
          .video-meta { color: #64748b; font-size: 0.85rem; }
          
          .watch-link { color: #22c55e; text-decoration: none; font-size: 0.85rem; font-weight: 700; border: 1px solid rgba(34, 197, 94, 0.3); padding: 8px 16px; border-radius: 10px; transition: all 0.2s; white-space: nowrap; }
          .watch-link:hover { background: #22c55e; color: #000; border-color: #22c55e; }

          .pagination { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-top: 1rem; }
          .pagination-info { color: #64748b; font-size: 0.9rem; font-weight: 600; }
          .pagination-controls { display: flex; gap: 0.5rem; }
          .page-btn { background: #1a1a24; color: #94a3b8; border: 1px solid #2a2a3a; padding: 10px 18px; border-radius: 12px; text-decoration: none; font-size: 0.9rem; font-weight: 700; transition: all 0.2s; }
          .page-btn:hover:not(.disabled) { border-color: #22c55e; color: #fff; background: rgba(34, 197, 94, 0.05); }
          .page-btn.disabled { opacity: 0.3; cursor: not-allowed; pointer-events: none; }

          .data-list { display: flex; flex-wrap: wrap; gap: 0.5rem; background: #000; padding: 1rem; border-radius: 16px; font-family: monospace; font-size: 0.85rem; border: 1px solid #2a2a3a; }
          .data-list div { background: #111; padding: 4px 10px; border-radius: 6px; border: 1px solid #222; color: #94a3b8; }
          .data-list span { color: #22c55e; font-weight: 700; }
          
          .links { display: flex; gap: 0.75rem; margin-top: 2.5rem; flex-wrap: wrap; justify-content: center; }
          .link-btn { padding: 12px 20px; border-radius: 14px; border: 1px solid #2a2a3a; color: #94a3b8; text-decoration: none; font-size: 0.9rem; font-weight: 600; transition: all 0.2s; }
          .link-btn:hover { background: #2a2a3a; color: #fff; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="status-badge"><div class="pulse"></div> Systems Operational</div>
          <h1>NicheStream</h1>
          <p class="tagline">Ad-free niche video aggregator</p>
          
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">${videoCount}</div>
              <div class="stat-label">Videos Indexed</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${channelCount}</div>
              <div class="stat-label">Channels Tracked</div>
            </div>
          </div>

          <div class="controls-row">
            <div class="niche-selector">
              <select class="niche-select" onchange="window.location.href='/?limit=${limit}&niche=' + encodeURIComponent(this.value)">
                ${nicheOptions}
              </select>
            </div>
            <div class="limit-selector">
              <select class="limit-select" title="Items per page" onchange="window.location.href='/?niche=${encodeURIComponent(selectedNicheName || '')}&limit=' + this.value">
                ${limitOptions}
              </select>
            </div>
          </div>

          <div class="section-title">Latest indexed videos <span>${activeNiche?.name || 'All'}</span></div>
          <div class="video-feed">
            ${videoList || '<div style="padding: 2rem; text-align: center; color: #444;">No videos indexed yet. Syncing...</div>'}
          </div>

          <div class="pagination">
            <div class="pagination-info">Page ${page} of ${totalPages || 1}</div>
            <div class="pagination-controls">
              <a href="${prevUrl}" class="page-btn ${!prevUrl ? 'disabled' : ''}">Previous</a>
              <a href="${nextUrl}" class="page-btn ${!nextUrl ? 'disabled' : ''}">Next</a>
            </div>
          </div>

          <div class="section-title">Platform Distribution</div>
          <div class="data-list">${platformList || 'Waiting for sync...'}</div>

          <div class="links">
            <a href="/health" class="link-btn">Health Check</a>
            <a href="/trpc/niche.list" class="link-btn">API Documentation</a>
          </div>
        </div>
      </body>
      </html>
    `);
    } catch (error) {
      server.log.error(error);
      reply.status(500).send({
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? (error as any).stack : undefined
      });
    }
  });

  // ── Health check ───────────────────────────────────────
  server.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'nichestream-api',
  }));

  // ── Start ──────────────────────────────────────────────
  try {
    await server.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`\n[NicheTube] 🚀 API running at http://localhost:${PORT}`);
    console.log(`[NicheTube] tRPC endpoint: http://localhost:${PORT}/trpc`);
    console.log(`[NicheTube] Health check:  http://localhost:${PORT}/health\n`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

main();
