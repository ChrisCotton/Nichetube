/**
 * Fetcher index — re-exports all platform fetchers for easy orchestration.
 */

import * as youtube from './youtube.js';
import * as odysee from './odysee.js';
import * as bitchute from './bitchute.js';
import * as rumble from './rumble.js';
import * as vimeo from './vimeo.js';
import * as dailymotion from './dailymotion.js';

export const fetchers = {
    youtube,
    odysee,
    bitchute,
    rumble,
    vimeo,
    dailymotion,
} as const;

export type FetcherName = keyof typeof fetchers;
