import { initTRPC } from '@trpc/server';
import { prisma } from '@nichestream/db';
import type { PrismaClient } from '@nichestream/db';

// ── Context ──────────────────────────────────────────────

export interface Context {
    prisma: PrismaClient;
}

export function createContext(): Context {
    return { prisma };
}

// ── tRPC Init ────────────────────────────────────────────

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
