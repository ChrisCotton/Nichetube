import { router } from '../trpc.js';
import { nicheRouter } from './nicheRouter.js';

export const appRouter = router({
    niche: nicheRouter,
});

export type AppRouter = typeof appRouter;
