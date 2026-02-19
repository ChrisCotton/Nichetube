/**
 * tRPC client configuration for React Native.
 *
 * Provides the tRPC hooks and React Query provider
 * that all screens use to call the backend API.
 */

import { createTRPCReact } from '@trpc/react-query';

import type { AppRouter } from '../../../server/src/routers/index';

export const trpc = createTRPCReact<AppRouter>();

// ── API URL ──────────────────────────────────────────────
// In development, use your local machine's IP address
// In production, use your deployed API URL
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3002/trpc';
