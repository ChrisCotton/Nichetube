import type { RawVideoData } from '../services/syncService.js';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

export async function fetchVideos(query: string, limit = 20): Promise<RawVideoData[]> {
    console.log(`[Bitchute] 🔍 Searching via Puppeteer for: ${query}`);
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--window-size=1920,1080'],
    });

    try {
        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36');

        const searchUrl = `https://www.bitchute.com/search/?query=${encodeURIComponent(query)}&kind=video`;
        await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

        // Wait for results to appear by checking for video links
        try {
            await page.waitForFunction(() => document.querySelectorAll('a[href^="/video/"]').length > 0, { timeout: 15000 });
            await new Promise(r => setTimeout(r, 5000)); // Longer stabilization for heavy BitChute page
        } catch (e) {
            console.warn('[Bitchute] ⚠️ Timeout: No video links found on results page');
            return [];
        }

        const videos = await page.evaluate((limit) => {
            const videoGroups: Record<string, any> = {};
            const elements = document.querySelectorAll('a[href^="/video/"]');

            for (const el of elements) {
                const href = el.getAttribute('href');
                const idMatch = href?.match(/\/video\/([^/]+)/);
                if (!idMatch) continue;
                const id = idMatch[1].replace(/\//g, ''); // Ensure clean ID

                if (!videoGroups[id]) {
                    videoGroups[id] = { id, title: '', thumbnail: null };
                }

                // If this link has text content, it's likely the title link
                const text = el.textContent?.trim();
                if (text && text.length > videoGroups[id].title.length) {
                    videoGroups[id].title = text;
                }

                // Check for thumbnail
                const img = el.querySelector('img') || el.querySelector('.q-img__image');
                if (img) {
                    const src = img.getAttribute('src') || img.getAttribute('data-src') || (img as HTMLImageElement).src;
                    if (src && !src.includes('data:image')) {
                        videoGroups[id].thumbnail = src;
                    }
                }
            }

            return Object.values(videoGroups).slice(0, limit).map(v => ({
                id: v.id,
                title: v.title || 'Untitled',
                thumbnailUrl: v.thumbnail,
                videoUrl: `https://www.bitchute.com/video/${v.id}/`,
                platform: 'BITCHUTE',
                publishedAt: new Date().toISOString(),
            }));
        }, limit);

        console.log(`[Bitchute] 📥 Found ${videos.length} videos`);
        return videos as RawVideoData[];
    } catch (error) {
        console.error('[Bitchute] Fetch error:', error);
        return [];
    } finally {
        await browser.close();
    }
}
