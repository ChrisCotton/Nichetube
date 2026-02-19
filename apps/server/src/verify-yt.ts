import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnv = path.join(__dirname, '../../../.env');
console.log(`🔍 DEBUG: Loading .env from: ${rootEnv}`);
dotenv.config({ path: rootEnv });

console.log('🔑 DEBUG: YouTube Key Status:', process.env.YOUTUBE_API_KEY ? 'FOUND' : 'MISSING');

// Use dynamic imports to ensure dotenv.config() has finished
const [{ fetchers }, { VideoSyncService }, { prisma }] = await Promise.all([
    import('./fetchers/index.js'),
    import('./services/syncService.js'),
    import('@nichestream/db')
]);

async function verify() {
    console.log('🚀 Starting verification sync for YouTube...');
    const niches = await (prisma as any).niche.findMany();

    for (const niche of niches) {
        console.log(`\n📂 Syncing niche: ${niche.name}`);
        const query = niche.keywords.slice(0, 3).join(' ');

        const fetcher = (fetchers as any)['youtube'];
        if (!fetcher) continue;

        try {
            process.stdout.write(`  ⏳ Fetching from YOUTUBE... `);
            const rawVideos = await fetcher.fetchVideos(query, 10);
            console.log(`📥 Got ${rawVideos.length} results`);

            if (rawVideos.length > 0) {
                const { synced, skipped } = await VideoSyncService.syncNicheVideos(niche.id, rawVideos);
                console.log(`  ✅ Synced: ${synced}, Skipped: ${skipped}`);
            }
        } catch (e) {
            console.error(`  ❌ Failed: ${e.message}`);
        }
    }

    const counts = await (prisma as any).video.groupBy({
        by: ['platform'],
        _count: { id: true }
    });
    console.log('\n📊 Updated Platform Distribution:');
    console.table(counts.map((c: any) => ({ Platform: c.platform, Count: c._count.id })));
}

verify().catch(console.error);
