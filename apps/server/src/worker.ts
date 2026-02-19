/**
 * Background worker — Cron-based video aggregation.
 *
 * Loops through all niches, queries each platform fetcher,
 * and pipes results through the sync service.
 *
 * Run: `npm run worker` or `tsx src/worker.ts`
 */

import 'dotenv/config';
import cron from 'node-cron';
import { prisma } from '@nichestream/db';
import { fetchers } from './fetchers/index.js';
import { VideoSyncService } from './services/syncService.js';

async function runSync() {
    console.log(`\n🔄 [${new Date().toISOString()}] Starting sync cycle...`);

    const niches = await prisma.niche.findMany();

    for (const niche of niches) {
        console.log(`\n📂 Syncing niche: ${niche.name}`);

        // Build search query from niche keywords — use up to 5 keywords for better coverage
        const query = niche.keywords.slice(0, 5).join(' ');

        for (const [platform, fetcher] of Object.entries(fetchers)) {
            try {
                console.log(`  ⏳ Fetching from ${platform}...`);
                // Increased limit from 15 to 50 for deeper indexing
                const rawVideos = await fetcher.fetchVideos(query, 50);
                console.log(`  📥 Got ${rawVideos.length} raw results from ${platform}`);

                if (rawVideos.length > 0) {
                    const { synced, skipped } = await VideoSyncService.syncNicheVideos(
                        niche.id,
                        rawVideos
                    );
                    console.log(`  ✅ ${platform}: synced=${synced}, skipped=${skipped}`);
                }
            } catch (error) {
                console.error(`  ❌ ${platform} failed:`, error);
            }
        }
    }

    console.log(`\n✅ Sync cycle complete.`);
}

// ── Schedule ─────────────────────────────────────────────
// Run every 30 minutes
cron.schedule('*/30 * * * *', runSync);

// Also run immediately on startup
console.log('🚀 NicheStream Worker started. Scheduling sync every 30 minutes.');
runSync().catch(console.error);
