import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { Platform } from '@nichestream/db';

// Use stealth plugin to avoid detection
puppeteer.use(StealthPlugin());

/**
 * Headless stream URL extractor for platforms requiring DOM inspection (Rumble/Bitchute).
 */
export class VideoExtractor {
  /**
   * Navigates to a video page and extracts the underlying media source (.mp4).
   */
  static async getCleanSource(url: string, platform: Platform): Promise<string | null> {
    console.log(`[NicheTube] 🔍 Launching headless extraction for ${platform}: ${url}`);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    try {
      const page = await browser.newPage();

      // Set a realistic user agent
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36');

      // Block unnecessary assets to save bandwidth and speed up extraction
      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const type = req.resourceType();
        if (['image', 'stylesheet', 'font', 'media'].includes(type) && !req.url().includes('.mp4')) {
          req.abort();
        } else {
          req.continue();
        }
      });

      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      let source: string | null = null;

      if (platform === Platform.RUMBLE) {
        // Rumble often embeds the source in a video tag or JSON-LD
        source = await page.evaluate(() => {
          const video = document.querySelector('video.hvp-video-element') || document.querySelector('video');
          return video ? video.getAttribute('src') : null;
        });
      } else if (platform === Platform.BITCHUTE) {
        // Bitchute typically has a direct source in the video tag
        source = await page.evaluate(() => {
          const video = document.querySelector('video');
          if (video) {
            const src = video.getAttribute('src');
            if (src) return src;
            const sourceTag = video.querySelector('source');
            return sourceTag ? sourceTag.getAttribute('src') : null;
          }
          return null;
        });
      }

      if (source) {
        console.log(`[NicheTube] ✅ Successfully extracted source: ${source}`);
      } else {
        console.warn(`[NicheTube] ⚠️ Could not find video source for ${url}`);
      }

      return source;
    } catch (error) {
      console.error(`[NicheTube] ❌ Extraction failed for ${url}:`, error);
      return null;
    } finally {
      await browser.close();
    }
  }
}
