import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // ── Define Niches ──────────────────────────────────────
    const nichesToCreate = [
        {
            name: 'Construction',
            keywords: ['construction', 'building', 'concrete', 'excavation', 'framing', 'roofing', 'plumbing', 'heavy equipment'],
        },
        {
            name: 'Large Format Printing',
            keywords: ['large format printing', 'vinyl wrap', 'sign making', 'plotter', 'printing press', 'banner printing', 'uv printing'],
        },
        {
            name: 'Roofing',
            keywords: ['roofing', 'shingles', 'roof repair', 'metal roof', 'slate roof', 'roof installation', 'gutter cleaning'],
        },
        {
            name: 'Breakdancing',
            keywords: ['breakdancing', 'bboy', 'bgirl', 'breaking world championship', 'power moves', 'toprock', 'footwork breakdance'],
        },
        {
            name: 'Skateboarding',
            keywords: ['skateboarding', 'thrasher', 'skate trick tips', 'street skating', 'skatepark', 'kickflip', 'ollie', 'skate contest'],
        },
        {
            name: 'Digital Music Production',
            keywords: ['ableton live', 'fl studio', 'music production tutorial', 'mixing and mastering', 'sound design', 'serum tutorial', 'daw tips'],
        },
        {
            name: 'Synagogue of Satan',
            keywords: ['synagogue of satan', 'revelation 2:9', 'revelation 3:9', 'biblical history', 'theological study', 'ancient manuscripts', 'scripture breakdown'],
        },
    ];

    const createdNiches = [];
    for (const niche of nichesToCreate) {
        const created = await prisma.niche.upsert({
            where: { name: niche.name },
            update: { keywords: niche.keywords },
            create: niche,
        });
        createdNiches.push(created);
        console.log(`✅ Niche created: ${created.name}`);
    }

    const constructionNiche = createdNiches.find(n => n.name === 'Construction')!;

    // ── Seed some sample videos ────────────────────────────
    const sampleVideos = [
        {
            externalId: 'yt-demo-001',
            platform: 'YOUTUBE' as const,
            title: 'How to Frame a House from Start to Finish',
            description: 'Complete guide to residential framing, from sill plates to rafters.',
            thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            duration: 1820,
            publishedAt: new Date('2025-11-15'),
            relevanceScore: 0.95,
            nicheId: constructionNiche.id,
        },
        {
            externalId: 'vm-demo-001',
            platform: 'VIMEO' as const,
            title: 'Commercial Concrete Pour — Time Lapse',
            description: 'Mesmerizing time-lapse of a 10,000 sq ft concrete foundation pour.',
            thumbnailUrl: 'https://i.vimeocdn.com/video/placeholder.jpg',
            videoUrl: 'https://vimeo.com/123456789',
            duration: 420,
            publishedAt: new Date('2025-12-01'),
            relevanceScore: 0.92,
            nicheId: constructionNiche.id,
        },
        {
            externalId: 'rb-demo-001',
            platform: 'RUMBLE' as const,
            title: 'MASSIVE Excavator Moving Earth — Heavy Equipment',
            description: 'Watch this CAT 390F clear a building site in record time.',
            thumbnailUrl: 'https://sp.rmbl.ws/placeholder.jpg',
            videoUrl: 'https://rumble.com/v-demo.html',
            cleanStreamUrl: 'https://sp.rmbl.ws/demo.mp4',
            duration: 900,
            publishedAt: new Date('2025-10-20'),
            relevanceScore: 0.88,
            nicheId: constructionNiche.id,
        },
        {
            externalId: 'od-demo-001',
            platform: 'ODYSEE' as const,
            title: 'Off-Grid Cabin Build — Episode 1: Foundation',
            description: 'Starting our off-grid cabin build with a pier foundation in the mountains.',
            thumbnailUrl: 'https://thumbnails.lbry.com/placeholder.jpg',
            videoUrl: 'https://odysee.com/@builder:a/cabin-ep1',
            duration: 2400,
            publishedAt: new Date('2025-09-10'),
            relevanceScore: 0.91,
            nicheId: constructionNiche.id,
        },
        {
            externalId: 'dm-demo-001',
            platform: 'DAILYMOTION' as const,
            title: 'Crane Operations — Safety and Best Practices',
            description: 'Essential crane safety, rigging, and signaling for jobsite operations.',
            thumbnailUrl: 'https://s1.dmcdn.net/v/placeholder.jpg',
            videoUrl: 'https://www.dailymotion.com/video/x-demo',
            duration: 1100,
            publishedAt: new Date('2026-01-05'),
            relevanceScore: 0.87,
            nicheId: constructionNiche.id,
        },
    ];

    for (const video of sampleVideos) {
        await prisma.video.upsert({
            where: {
                platform_externalId: {
                    platform: video.platform,
                    externalId: video.externalId,
                },
            },
            update: {},
            create: video,
        });
    }

    console.log(`✅ Seeded ${sampleVideos.length} sample videos`);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error('❌ Seed failed:', e);
        await prisma.$disconnect();
        process.exit(1);
    });
