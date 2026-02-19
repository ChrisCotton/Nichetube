import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router/stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc, API_URL } from '../utils/trpc';
import superjson from 'superjson';
import { useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import '../global.css';

export default function RootLayout() {
    const [queryClient] = useState(() => new QueryClient());
    const [trpcClient] = useState(() =>
        trpc.createClient({
            links: [
                httpBatchLink({
                    url: API_URL,
                    transformer: superjson as any,
                }),
            ],
        })
    );

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <trpc.Provider client={trpcClient} queryClient={queryClient}>
                <QueryClientProvider client={queryClient}>
                    <View style={{ flex: 1, backgroundColor: '#0f0f13' }}>
                        <StatusBar style="light" />
                        <Stack
                            screenOptions={{
                                headerShown: false,
                                contentStyle: { backgroundColor: '#0f0f13' },
                            }}
                        >
                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                            <Stack.Screen name="video/[id]" options={{ presentation: 'modal' }} />
                        </Stack>
                    </View>
                </QueryClientProvider>
            </trpc.Provider>
        </GestureHandlerRootView>
    );
}
