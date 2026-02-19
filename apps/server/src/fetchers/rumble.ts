import type { RawVideoData } from '../services/syncService.js';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

export async function fetchVideos(query: string, limit = 20): Promise<RawVideoData[]> {
    console.log(`[Rumble] 🔍 Searching via Puppeteer for: ${query}`);
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--window-size=1920,1080'],
    });

    try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36');

        const searchUrl = `https://rumble.com/search/video?q=${encodeURIComponent(query)}`;
        // Use domcontentloaded for speed, wait manually for the items
        await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

        try {
            await page.waitForSelector('.video-listing-entry, .video-item', { timeout: 15000 });
            // Small stabilization wait for lazy-loaded info
            await new Promise(r => setTimeout(r, 2000));
        } catch (e) {
            console.warn('[Rumble] ⚠️ Timeout: No video entries found on results page');
            return [];
        }

        const videos = await page.evaluate((limit) => {
            const items: any[] = [];
            const elements = document.querySelectorAll('.video-listing-entry');

            for (const el of elements) {
                if (items.length >= limit) break;

                const linkEl = el.querySelector('a.video-item--a');
                const href = linkEl?.getAttribute('href');
                if (!href) continue;

                const titleEl = el.querySelector('.video-item--title');
                const title = titleEl?.textContent?.trim() || 'Untitled';

                const imgEl = el.querySelector('.video-item--img');
                const thumb = imgEl?.getAttribute('src') || imgEl?.getAttribute('data-src') || null;

                const channelEl = el.querySelector('.video-item--by-a');
                const channelName = channelEl?.textContent?.trim() || null;

                items.push({
                    id: href.replace(/^\//, '').replace(/\.html$/, '').replace(/\//g, '_'),
                    title,
                    thumbnailUrl: thumb,
                    videoUrl: href.startsWith('http') ? href : `https://rumble.com${href}`,
                    platform: 'RUMBLE',
                    channelName,
                    publishedAt: new Date().toISOString(),
                });
            }
            return items;
        }, limit);

        console.log(`[Rumble] 📥 Found ${videos.length} videos`);
        return videos as RawVideoData[];
    } catch (error) {
        console.error('[Rumble] Fetch error:', error);
        return [];
    } finally {
        await browser.close();
    }
}
