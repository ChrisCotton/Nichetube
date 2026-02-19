import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc, API_URL } from './utils/trpc';
import superjson from 'superjson';
import FeedScreen from './screens/FeedScreen';
import PlayerScreen from './screens/PlayerScreen';
import type { VideoCardData } from './components/VideoCard';

const queryClient = new QueryClient();
const trpcClient = trpc.createClient({
    links: [
        httpBatchLink({
            url: API_URL,
            transformer: superjson as any,
        }),
    ],
});

function AppContent() {
    const [selectedVideo, setSelectedVideo] = useState<VideoCardData | null>(null);

    if (selectedVideo) {
        return (
            <PlayerScreen
                video={selectedVideo}
                onBack={() => setSelectedVideo(null)}
            />
        );
    }

    return <FeedScreen onVideoPress={setSelectedVideo} />;
}

export default function App() {
    return (
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
            <QueryClientProvider client={queryClient}>
                <AppContent />
            </QueryClientProvider>
        </trpc.Provider>
    );
}
